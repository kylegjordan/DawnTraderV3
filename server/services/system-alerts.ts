/**
 * ═════════════════════════════════════════════════════════════════════════════
 * B-NEW-40 — System Alerts Library
 * ═════════════════════════════════════════════════════════════════════════════
 *
 * Persistent queue of "events that someone needs to look at" — both human
 * operators (UI tab) and AI agents (per-turn check in CC + Langston sessions).
 *
 * Writers that touch this file concurrently (census: B_ALERT_ACTOR_ALLOWLIST_PRE_AUDIT §A3):
 *   - The CLI (`scripts/system-alerts.ts`) — operator/AI-invoked, incl. Langston over SSH
 *   - The dispatcher timer (15-min systemd timer on staging) — promotes
 *     scheduled events to active when their `triggers_at` arrives; writes no identity
 *   - The governance-checker timers (poller + heartbeat) — add + resolve via the CLI
 *   - The HTTP API (`/api/system-alerts/:id/acknowledge`) — UI ack button
 *   - Direct library importers: `scripts/b-new-40-soak-verify.ts` (ack) and the
 *     one-shot resolve-provenance backfill script
 *   - The liveness watchdog (`server/scripts/staging-liveness-watchdog.mjs`) —
 *     can add rows independently of this library, under the same lock (#647)
 *
 * Identity: every `by` that reaches ackAlert/resolveAlert must normalise into
 * ALERT_ACTORS (B-ALERT-ACTOR-ALLOWLIST, #987) — free text is refused before the lock.
 *
 * Concurrency model: shared file lock (`/var/log/dawntrader/system-alerts.jsonl.lock`)
 * with exclusive token publication and guarded reclamation: a parseable owner
 * record is reclaimed only once its owner is proven dead (at once); a legacy or
 * unparseable lock, which carries no liveness, only once it is 30 s old.
 *
 * Parse resilience: malformed JSONL lines are skipped with a console.warn,
 * not abort-on-error. Operator can fix in place; reader keeps going.
 *
 * First-deploy bootstrap: the first `add` call creates the file if it doesn't
 * exist (Langston Step 1 review concern — the per-turn check fail-soft path
 * handles file-missing gracefully but bootstrapping cleanly is preferred).
 *
 * Schema-versioning: all entries currently `schema_version: 1`. Future schema
 * changes bump this and old readers must skip-or-migrate based on version.
 *
 * Reference: B_NEW_40_SCOPE.md §2.8, B_NEW_40_PRE_AUDIT.md §2.7
 * ═════════════════════════════════════════════════════════════════════════════
 */

import * as fs from 'node:fs';
import * as path from 'node:path';
import * as crypto from 'node:crypto';
import { withAlertFileLock } from './system-alert-file-lock.mjs';
import { listWatchdogPinnedIds, recoverWatchdogAttempt, writeDurably } from './watchdog-alert-store.mjs';
import {
  AlertArchiveUnreadable, archivePathsFor, buildArchiveIndex, lookupArchive, readArchiveRows, scanArchiveBytes,
  type ArchiveLookup,
} from './system-alert-archive.mjs';

export { AlertArchiveUnreadable };

// B-NEW-51: env-overridable for unit tests (defaults to the staging path —
// SYSTEM_ALERTS_FILE is never set in staging/prod, so behavior is unchanged).
export const ALERTS_FILE = process.env.SYSTEM_ALERTS_FILE || '/var/log/dawntrader/system-alerts.jsonl';

export type AlertState = 'scheduled' | 'active' | 'acknowledged' | 'resolved';

// ─── B-GOV-INTEGRITY-1 (OBJ-4, 2026-07-10): category is a SINGLE SOURCE ───────
//
// The runtime SSOT and the compile-time type are now the SAME thing — the type
// is DERIVED from this const. Before this batch the type declared 6 members
// while the live data held 13, because a `as AlertCategory` cast in the CLI
// admitted anything: a validator beside a still-present cast is a second lock on
// a door whose first lock is broken (Langston). The cast is deleted; every new
// alert's category is validated against ALERT_CATEGORIES at addAlert().
//
// Membership decided by Langston 2026-07-10 (Step-2): categories with a real
// forward consumer. `health_check` stays (2 live writers at the ref:
// database-monitor + b-storage-archival-health; a 3rd pending #441). `recurring`
// dropped (zero writers). Everything else is GRANDFATHERED — accepted on read
// for historical rows, never creatable anew.
export const ALERT_CATEGORIES = [
  'governance',          // B-GOV governance-checker: missing/thin/hollow doc-set gaps
  'breakage',
  'soak_verification',
  'one_off',
  'verification',
  'reminder',
  'health_check',        // disk / archival-cron-silence / freshness system health
] as const;
export type AlertCategory = typeof ALERT_CATEGORIES[number];

// Historical categories present in stored rows but NOT creatable going forward.
// Kept ONLY so validation of existing data does not reject its own history —
// addAlert() refuses these; readers accept them. (Never rewrite stored rows.)
export const GRANDFATHERED_ALERT_CATEGORIES = [
  'test',
  'reorg_b2_1_window',
  'b46b_soak_analysis',
  'comms_decommission',
  'weekend_restart_verification',
  'scheduled_verification',
  'tec_selfheal_verify',
  'health_check', // also creatable; listed for reader-completeness
  'recurring',    // dropped from creatable set this batch
] as const;

/**
 * OBJ-4 gate: a NEW alert's category must be in the creatable SSOT. Rejects
 * loudly — a typo or an off-taxonomy string can no longer slip in via a cast and
 * then vanish from every consumer keyed on the real set. Returns the value
 * narrowed to AlertCategory so call sites need no cast.
 */
export function assertCategoryCreatable(c: string): AlertCategory {
  if ((ALERT_CATEGORIES as readonly string[]).includes(c)) return c as AlertCategory;
  throw new Error(
    `addAlert: category (${c.length} chars, not echoed) is not creatable. ` +
    `Allowed: ${ALERT_CATEGORIES.join(' | ')}. ` +
    `(Grandfathered-historical categories are accepted on read but cannot be created.)`,
  );
}

export type AlertSeverity = 'info' | 'warning' | 'critical';

// ─── B-GOV-INTEGRITY-1 (OBJ-3, 2026-07-10): class-driven delivery ────────────
//
// Delivery was severity-only: warning+critical post, info skips — so 117 of 254
// alerts (info) never reached Discord, INCLUDING info-severity `governance`
// alerts (a governance gap that pages nobody is the whole problem this program
// exists to fix). Delivery is now CLASS-driven: a category that must never be
// silent delivers at ANY severity; everything else keeps the severity gate (a
// routine info health check still need not page). Categories, not severities,
// decide whether an alert can be silent.
export const ALWAYS_DELIVER_CATEGORIES = new Set<string>([
  'governance', // a doc-set gap must never be silent (Langston, Step-2)
  'breakage',   // a break must never be silent regardless of how it was filed
]);

/**
 * OBJ-3 delivery gate. Returns true iff this alert should be pushed to the
 * Discord alerts sink. Warning/critical always deliver (unchanged); an info
 * alert delivers only if its category must-never-be-silent.
 */
export function shouldDeliverToDiscord(alert: Pick<SystemAlert, 'severity' | 'category'>): boolean {
  if (alert.severity === 'warning' || alert.severity === 'critical') return true;
  return ALWAYS_DELIVER_CATEGORIES.has(alert.category);
}

// ─── B-GOV-INTEGRITY-1 (F3b, 2026-07-10): resolve provenance primitives ──────
//
// `resolved_by_transport` is the channel a resolve arrived through. It is the
// VERIFIABLE half of the who-resolved-this question — stamped by CODE, never typed
// by a person: there is no `--transport` flag, so a human resolve through the CLI
// can only ever record `cli`. Each entry point hands its own literal; one in-process
// helper, `resolveAlertsByDedupeKey`, passes its caller's transport through, and every
// caller of THAT is server code that hands it a literal too (B-VENUE-QUIET-ALERTING,
// 2026-10-07 — this comment said "never passed by the caller", which the pass-through
// hop made false as written; Langston r2 §7).
//   `engine` — a CLASS, not a caller: the server runtime resolving IN-PROCESS (no CLI, no
//   HTTP request, no timer script). Every server-side resolver uses it and is told apart by
//   its ACTOR; a transport enum that gained a value per caller would be a caller list and
//   partition nothing (Langston r2 §7).
//   `timer-script` — a CLASS, not a caller (B-B75-EXPORT-COMPLETENESS #1195, Langston Step-2 B-4):
//   a scheduled process OUTSIDE the server runtime resolving IN-PROCESS, without the CLI. The
//   timer scripts that go through the CLI (governance-checker, deploy-drift-monitor) stamp `cli`,
//   truthfully; `engine` excludes timer scripts by definition. First member: the B75 sweep.
//   REMOVED under rule 18 (B-B75-EXPORT-COMPLETENESS, Langston Step-4 gate C record iii):
//   `governance-checker`, `dispatcher` and `api`. The discriminating evidence, for each of the
//   three: (a) NO caller passes it — every resolveAlert / resolveAlertsByDedupeKey call site in
//   server/, scripts/ and client/ hands `cli`, `engine` or (now) `timer-script`; and (b) NO row
//   carries it — resolved_by_transport over all 2,104 queue rows is cli 1726 / engine 109 /
//   null 269 (Langston's read, 2026-10-17). A value with no writer and no stored instance is a
//   dead branch of the enum, and keeping two of three would make the rule's argument fail to
//   discriminate. A future channel adds its class back when it gains its first caller.
export type ResolveTransport = 'cli' | 'engine' | 'timer-script';

// Sanctioned sentinels: the ONLY non-reference strings resolution_evidence may
// hold. `NO-EVIDENCE-GIVEN` forces an HONEST admission (better than a fake
// reference); `provenance-unknown-pre-F3b` is the audited backfill marker (OBJ-2)
// — enumerated here so a backfilled row does not fail this very validator on a
// re-run. Two sanctioned literals in ONE set, not two free strings that happen
// to differ (a set, not a count).
export const RESOLUTION_EVIDENCE_SENTINELS = [
  'NO-EVIDENCE-GIVEN',
  'provenance-unknown-pre-F3b',
] as const;
export type ResolutionEvidenceSentinel = typeof RESOLUTION_EVIDENCE_SENTINELS[number];

/**
 * Hard gate for `resolution_evidence` (B-GOV-INTEGRITY-1 OBJ-1, Langston Q2).
 * A non-empty check is NOT enough — it passes "looks fine", which is the exact
 * texture of the 249 empty closes with a word added. Evidence must EITHER be a
 * sanctioned sentinel OR carry a re-derivable reference token:
 *   - a path:line          (server/foo.ts:42)
 *   - a git sha            (7–40 hex)
 *   - a uuid               (alert id / run id)
 *   - a doc section ref    (§3.2, #440)
 *
 * HONEST LIMIT (Langston Step-4): this is a FORCING FUNCTION, not airtight
 * validation. Any shape gate is defeatable — an English hex-word like "defaced"
 * matches the sha rule. The real safety is the sanctioned `NO-EVIDENCE-GIVEN`
 * escape hatch: it lets an honest "I have no reference" through, so nobody needs
 * to fake one. The gate raises the cost of a lazy close; it does not verify the
 * reference exists (that is Layer-B, in the checker, at the graded ref).
 */
export function isValidResolutionEvidence(s: unknown): s is string {
  if (typeof s !== 'string') return false;
  const t = s.trim();
  if ((RESOLUTION_EVIDENCE_SENTINELS as readonly string[]).includes(t)) return true;
  return (
    /[\w.\/-]*[.\/][\w.\/-]*:\d+/.test(t) ||                    // path:line — requires a '.' or '/' so a bare time ("3:00") fails
    /\b[0-9a-f]{7,40}\b/i.test(t) ||                            // git sha (7–40 hex) — permissive by design (see HONEST LIMIT)
    /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/i.test(t) || // uuid
    /[§#]\s*[\w.\-]+/.test(t)                                   // doc section / issue ref
  );
}

// ─── B-ALERT-ACTOR-ALLOWLIST (#987, 2026-09-02): who may act on an alert ───────
//
// `acknowledged_by` / `resolved_by_claimed` were free text: 782 rows carried 75
// (MEASURED 2026-09-02, the whole alerts file at that date — a count, not a rate,
// and it does not update itself: re-measure before citing it, never quote it from here.)
// distinct strings, most of them dated one-offs (`cc-session-<date>`) that
// identify nobody — the retired convention CLAUDE.md §10.5 step 3 itself taught
// for 26 days before the session roster existed. The identity is now ONE
// canonical table, defined here, tagged by what each entry IS, applied at BOTH
// write paths before the lock. Free text is refused, never mapped by guesswork:
// the normalisation table below is EXACT strings after trim + lowercase — never a
// prefix, never a regex — so `langston (transport: …)` is refused, not mapped
// (Langston Step-2 condition L3). Historical rows are NOT rewritten (OBJ-5).
export type AlertActorTag = 'roster' | 'codex' | 'advisory' | 'machine' | 'human';
export interface AlertActor {
  readonly value: string;
  readonly tag: AlertActorTag;
  readonly why: string;
}
export const ALERT_ACTORS = [
  // roster — the four Claude Code sessions, bound in .claude/cc-session-roster.json
  { value: 'cc-a',     tag: 'roster', why: 'Claude Old (OLD Claude) — roster-bound session' },
  { value: 'cc-b',     tag: 'roster', why: 'Claude New (NEW Claude) — roster-bound session' },
  { value: 'cc-c',     tag: 'roster', why: 'Claude Analyst (ANALYST Claude) — roster-bound session' },
  { value: 'cc-infra', tag: 'roster', why: 'Infra Claude — roster-bound session' },
  // codex — the failover crew (B-CODEX-FAILOVER #1192, Kyle 2026-10-13): one Codex session per Claude folder, acting under
  // ITS OWN name, never its Claude counterpart's (#656/#987 provenance). They deploy and act on alerts like the roster.
  { value: 'codex-a', tag: 'codex', why: 'OLD Codex — the Codex stand-in for OLD Claude (CC-A) while Kyle\'s weekly Claude allowance is used up (B-CODEX-FAILOVER #1192)' },
  { value: 'codex-b', tag: 'codex', why: 'NEW Codex — the Codex stand-in for NEW Claude (CC-B) while Kyle\'s weekly Claude allowance is used up (B-CODEX-FAILOVER #1192)' },
  { value: 'codex-c', tag: 'codex', why: 'ANALYST Codex — the Codex stand-in for ANALYST Claude (CC-C) while Kyle\'s weekly Claude allowance is used up (B-CODEX-FAILOVER #1192)' },
  { value: 'codex-infra', tag: 'codex', why: 'INFRA Codex — the Codex stand-in for Infra Claude (CC-INFRA) while Kyle\'s weekly Claude allowance is used up (B-CODEX-FAILOVER #1192)' },
  // advisory — PM may own an alert action, but never deploys or confirms a governance exception. `codex-pm` is a
  // session identity only and is deliberately absent from this table; PM Codex acts on alerts only as `pm-codex`.
  { value: 'pm-claude', tag: 'advisory', why: 'PM Claude — project manager; may act on an alert, never deploys' },
  { value: 'pm-codex', tag: 'advisory', why: 'PM Codex — ChatGPT stand-in for PM Claude; may act on an alert, never deploys' },
  // machine — timers and scripts that act on the file with a fixed name
  { value: 'governance-checker',           tag: 'machine', why: 'scripts/governance-checker/poller.mjs (30-min timer): add + auto-resolve' },
  { value: 'governance-checker-heartbeat', tag: 'machine', why: 'scripts/governance-checker/heartbeat-check.mjs (15-min timer)' },
  { value: 'b-new-40-soak-verify',         tag: 'machine', why: 'scripts/b-new-40-soak-verify.ts — acks the soak alert it verifies' },
  { value: 'deploy-notice-watcher',        tag: 'machine', why: 'comms-infra/discord/dt-deploy-notice.py (2-min timer on Helsinki): posts the start and the outcome of every staging deploy that lands in an observation window to that window\'s owners, then resolves the deploy-in-window:<batch>:<sha>:<attempt> alert dt-deploy raised, citing the record and the post ids. Also arms and resolves its own daily heartbeat. B-DEPLOY-WINDOW-GUARD #1249 (Langston C-14).' },
  { value: 'dt-install-drift',             tag: 'machine', why: 'comms-infra/staging/dt-install-drift (daily root timer on staging, git as deploy): its deploy_windows check resolves a deploy-window-stale:<batch> alert once the register no longer shows that window stale, citing the register ref. It raises its own alerts with add (no actor needed). B-DEPLOY-WINDOW-GUARD #1249 (Langston gate B attack 2).' },
  { value: 'deploy-drift-monitor',         tag: 'machine', why: 'comms-infra/discord/dt-deploy-drift.sh (hourly cron on Helsinki): resolves its own drift rungs whenever a run concludes there is nothing to report — deployed==head, the range touches no runtime file, or the gap is under the floor with the deploy record corroborating (#1021; it was return-to-zero ONLY until 2026-09-09, which is the defect that batch fixed). The resolve evidence names which condition fired. B-DEPLOY-DRIFT-LINE #1002 — an hourly robot must not claim a session identity (#987/#1004).' },
  { value: 'vts-exit-monitor',              tag: 'machine', why: 'server/services/vts-runner.ts + server/core/trading/vts-rail.ts — resolves its own no-trigger-vts, vts-quiet and vts-quiet-resolve-stuck rows when the RE-MEASURED condition clears (the trade decided after the mint, or closed); B-XSTOCK-BID-TRIGGER-RELAND increment (4a), #1191/#638; transport `engine`' },
  { value: 'active-exit-monitor',           tag: 'machine', why: 'server/services/active-execution-engine.ts + venue-quiet-alerting.ts — resolves its own price-skip, venue-quiet and price-skip-config rows when the RE-MEASURED condition clears (B-VENUE-QUIET-ALERTING, #638/#526/#994), and its no-trigger-<mode> rows once the position decided after the mint or closed (server/services/paper-no-trigger-clear.ts, row 2 (4a) P1b), and its xstock-quote-size-unknown-<mode> row on the next clean hourly window (row 2 increment B, the size tripwire); transport `engine`' },
  { value: 'b75-retention-sweep',          tag: 'machine', why: 'server/scripts/b75-retention-sweep.ts (root cron 02:15 UTC): mints its own failure rows keyed b75-sweep:<parent>:<label>:<class> / b75-plain:<table>:<class> / b75-sweep:fatal and resolves them when a later run succeeds for that key; transport `timer-script`. A refused non-proven copy (`…:non-proven-existing`) is left for a human (B-B75-EXPORT-COMPLETENESS #1195).' },
  { value: 'passive-archive-watchdog',     tag: 'machine', why: 'server/services/passive-archive/recorder-connection.ts — resolves its own passive-archive-silent:<recorder> rows once data has flowed on that connection for the full clear window (B-CRYPTO-FEED-WATCHDOG #1232); transport `engine`' },
  { value: 'staging-liveness-watchdog',    tag: 'machine', why: 'Out-of-process watchdog. Resolves an exact occurrence through `watchdog-recover` after a durable healthy reading and a successful receipt (#647(i)); transport `cli`.' },
  { value: 'drift-dashboard-moved-day',    tag: 'machine', why: 'server/services/data-archive/moved-day-check.ts (in the app, called by the Drift Dashboard): raises disk-tiering-moved-day:phase15b_dbs_telemetry:<window> when a window covers telemetry days the disk-file job moved to warm storage, and resolves its own row when a later check of that window finds none (B-DISK-FILE-TIERING #1233, pre-audit P6); transport `engine`' },
  { value: 'xstock-bar-repair',            tag: 'machine', why: 'server/services/passive-archive/xstock-bar-availability.ts (the writer-cadence certificate repair): resolves its own xstock-bar-availability-certification-pending rows only when a measured global count of uncertified revisions is 0 (B-XSTOCK-BAR-AVAILABILITY R4)' },
  { value: 'xstock-bar-verdict-runner',    tag: 'machine', why: 'server/scripts/b-xstock-bar-availability-verdict-runner.ts (daily 00:15 UTC, scheduled from the root crontab but run as deploy via su - deploy -c and b-xstock-bar-availability-verdict-run.sh, which refuses root): writes the one-shot xstock-bar-availability-capacity-verdict:<window_start> alert and resolves its own xstock-bar-availability-verdict-runner-failed:<window_start> row once a verdict is written and read back, and the rows of an older window once the governed start moves; transport `timer-script` (B-XSTOCK-BAR-AVAILABILITY R7)' },
  { value: 'db-pool-monitor',              tag: 'machine', why: 'server/db-pool-alerts.ts (in the app, B-DB-POOL-GUARD OBJ-5): mints and resolves its own db-pool-* and app-unplanned-restart:* rows; also server/startup/db-boot-wait.ts, which raises and resolves its own db-boot-wait row while the boot waits for the database (B-DB-UNREACHABLE-POSTURE PL-5, #1260)' },
  { value: 'active-promotion-loop',        tag: 'machine', why: 'server/services/active-execution-engine.ts promotion loop + settings-staleness-gate.ts PromotionPauseAlertTracker: raises promotion-paused-settings-stale:<mode> once promotion has been paused 15 min on settings older than the ceiling, and resolves that row on the first loop tick back within the ceiling; transport `engine` (B-DB-UNREACHABLE-POSTURE PL-1, Langston Step-4 Gate A, #1260)' },
  { value: 'cron-recovery',                tag: 'machine', why: 'server/services/cron-occurrence-runner.ts — resolves only the exact cron_stale occurrence after its durable scheduled occurrence succeeds; transport `engine` (B-CRON-MISSED-CATCHUP #691)' },
  { value: 'langston-privacy-check',       tag: 'machine', why: 'comms-infra/langston-memory/bin/langston-privacy-check (daily 06:00Z timer on Helsinki, root): arms and resolves its own exposure alerts - a machine, so it never claims a session name (B-LANGSTON-CONTEXT)' },
  { value: 'crypto-universe-refresh',      tag: 'machine', why: 'server/services/crypto-universe-refresh.ts: resolves its own crypto-universe-refresh-rung-* rows on an applied or noop run, transport engine - a machine, so it never claims a session name (B-UNIVERSE-REFRESH-ACTS #1018, Langston Step-2 C3)' },
  { value: 'cost-env-capture',             tag: 'machine', why: 'server/services/cost-environment-writer.ts: raises and resolves its own cost-env-capture-build-sha row when the build identity is missing or malformed at start, transport engine - a machine, so it never claims a session name (B-COST-ENV-CAPTURE KD-142, pre-audit F-g/P3b)' },
  { value: 'crypto-recorder-boot-record',  tag: 'machine', why: 'server/services/passive-archive/crypto-recorder-boot-record.ts: resolves its own crypto-recorder-boot-record-failed:<boot_id> timeout row when the write the ceiling did not cancel lands, transport engine (B-RECORDER-BOOT-SET #1072, Langston Step-4 F2)' },
  { value: 'process-boot-record',          tag: 'machine', why: 'server/core/process-boot-record.ts (in the app): resolves its own process-boot-record-failed:<boot_id> row when the server\'s retried process_boots write lands, transport engine - a machine, so it never claims a session name (B-MEASUREMENT-BUILD-STAMP KD-284, P-6)' },
  { value: 'helsinki-disk-gauge',          tag: 'machine', why: 'comms-infra/helsinki/helsinki-disk-gauge (hourly root timer on Helsinki): resolves its own helsinki-disk-warn / helsinki-disk-critical rows once bavail is back above the level plus 1 GiB, and its own helsinki-disk-gauge-heartbeat row on each daily re-arm, citing the sample id - a machine, so it never claims a session name (B-HELSINKI-DISK-RETENTION KD-191, Langston Step-4 BLOCKER)' },
  { value: 'xstock-intake-writer',         tag: 'machine', why: 'server/services/passive-archive/ohlc-batch-writer.ts: resolves its own xstock-bar-availability-buffer-fail-stop row once xStock intake has reopened and stayed open for the settle window, with the episode record as evidence, transport engine - a machine, so it never claims a session name (B-XSTOCK-INTAKE-SELF-RECOVERY KD-183, Langston Step-2 C-7)' },
  { value: 'money-held-monitor',           tag: 'machine', why: 'server/services/money-held-refusal-alert.ts (in the app, called by getMoneyHeld): raises its own money-held-unavailable-<mode> row when money held refuses the module_constants money_held/refusal_alert_streak times in a row, and resolves it on the next successful money-held read (B-BALANCE-CORRECTNESS-PROOF OBJ-6, #618); transport `engine`' },
  { value: 'alert-store-compactor',        tag: 'machine', why: 'scripts/system-alerts.ts `compact` (runCompactionWithAlarms), run daily as a child of the staging liveness watchdog: resolves its own alert-store-oversize and alert-store-compaction-stale rows when a later compaction comes back healthy, citing the run id; transport `cli`. Its own identity because resolveAlert refuses staging-liveness-watchdog outside the receipt path (B-XSTOCK-SCAN-STALLS design B r2 §4-§5)' },
  // human
  { value: 'kyle',     tag: 'human', why: 'the decider; the alerts-page default' },
  { value: 'langston', tag: 'human', why: 'the reviewer, acting through the CLI over SSH from Helsinki' },
  { value: 'coltrane', tag: 'human', why: 'the Codex reviewer — stands in for Langston during a Codex shift (B-CODEX-FAILOVER #1192)' },
] as const satisfies readonly AlertActor[];
export type CanonicalAlertActor = typeof ALERT_ACTORS[number]['value'];
const ALERT_ACTOR_VALUES: ReadonlySet<string> = new Set(ALERT_ACTORS.map((a) => a.value));

// Exact-string aliases (matched AFTER trim + lowercase) that the live history
// actually used for a canonical actor. Anything not listed here and not in
// ALERT_ACTORS is refused — including every `cc-session-<date>`, the govflood
// and `cc-<alias>-<date>` forms, `phase4-*`, `b-new-43-*`, `test`, and a canonical
// name with text appended. A refused string is never silently mapped.
export const ALERT_ACTOR_NORMALISATION: Readonly<Record<string, CanonicalAlertActor>> = {
  'cc-a-old-claude':     'cc-a',
  'cc-analyst':          'cc-c',
  'cc-c-analyst':        'cc-c',
  'infra-claude':        'cc-infra',
  'langston (reviewer)': 'langston',
  'langston-reviewer':   'langston',
  'kyle-direct':         'kyle',   // the dt-deploy convention (scripts/dt-deploy.sh)
  // B-CODEX-FAILOVER: each Codex name in either word order (Kyle 2026-10-13: 'if I say it backwards, it knows who I mean').
  'old codex': 'codex-a',
  'codex old': 'codex-a',
  'old-codex': 'codex-a',
  'codex-old': 'codex-a',
  'new codex': 'codex-b',
  'codex new': 'codex-b',
  'new-codex': 'codex-b',
  'codex-new': 'codex-b',
  'analyst codex': 'codex-c',
  'codex analyst': 'codex-c',
  'analyst-codex': 'codex-c',
  'codex-analyst': 'codex-c',
  'infra codex': 'codex-infra',
  'codex infra': 'codex-infra',
  'infra-codex': 'codex-infra',
};

/**
 * Typed refusal. The message deliberately does NOT echo the refused string:
 * the governance-checker poller classifies a resolve failure as benign — and
 * prints nothing — when stderr matches /not found|already|terminal|resolved/i
 * (poller.mjs), so an echoed value containing one of those words would make
 * the refusal vanish. Length + the allowed set is enough for the caller, who
 * typed the value. (Same class fix applied to the category and evidence gates.)
 */
export class AlertActorError extends Error {
  readonly refusedLength: number;
  constructor(refusedLength: number) {
    super(
      `alert actor refused (${refusedLength} chars, not echoed); allowed: ` +
      `[${ALERT_ACTORS.map((a) => a.value).join(' | ')}]`,
    );
    this.name = 'AlertActorError';
    this.refusedLength = refusedLength;
  }
}

/**
 * Trim + lowercase, then exact membership or exact alias. Null = refused.
 *
 * #1000 (2026-09-04) — TOTALITY. This function shipped with `ALERT_ACTOR_NORMALISATION[key]`
 * on a PLAIN OBJECT LITERAL, so the lookup fell through to `Object.prototype` and `??` — which
 * catches only null/undefined — never saw the inherited value. MEASURED by execution, not read:
 * `constructor` returned the `Object` FUNCTION and `assertAlertActor`'s truthy check passed it,
 * after which `JSON.stringify` DROPPED it and the row landed with NO `acknowledged_by` KEY AT
 * ALL — an absent attribution inside the gate built to stop free-text attribution. `__proto__`
 * returned `Object.prototype` and wrote `{}`. `toString`/`valueOf`/`hasOwnProperty` refused only
 * ACCIDENTALLY, because `.toLowerCase()` mangles the key away from the prototype's spelling —
 * nothing in the design was doing that work.
 *
 * TWO independent guards, deliberately not one: `hasOwnProperty.call` stops the prototype chain,
 * and the `typeof === 'string'` check below stops ANY non-string escaping regardless of how it
 * got into the table. The second is what makes this robust to a future table gaining a
 * surprising key rather than to this one bug.
 */
export function normaliseAlertActor(by: unknown): CanonicalAlertActor | null {
  if (typeof by !== 'string') return null;
  const key = by.trim().toLowerCase();
  if (ALERT_ACTOR_VALUES.has(key)) return key as CanonicalAlertActor;
  if (!Object.prototype.hasOwnProperty.call(ALERT_ACTOR_NORMALISATION, key)) return null;
  const mapped: unknown = ALERT_ACTOR_NORMALISATION[key];
  if (typeof mapped !== 'string' || !ALERT_ACTOR_VALUES.has(mapped)) return null;
  return mapped as CanonicalAlertActor;
}

/**
 * The gate. Called by ackAlert and resolveAlert BEFORE ensureFileExists()/withLock,
 * mirroring the evidence gate: a refusal touches no file and takes no lock.
 * Returns the canonical value — that is what gets written, never the raw input.
 */
export function assertAlertActor(by: unknown): CanonicalAlertActor {
  const canonical = normaliseAlertActor(by);
  if (canonical) return canonical;
  throw new AlertActorError(typeof by === 'string' ? by.length : 0);
}

export interface SystemAlert {
  schema_version: 1;
  id: string;                                      // uuid
  created_at: string;                              // ISO-8601
  triggers_at: string;                             // ISO-8601 — when this should fire
  fired_at: string | null;                         // ISO-8601 — when dispatcher promoted scheduled → active
  acknowledged_at: string | null;                  // ISO-8601
  acknowledged_by: string | null;                  // a CanonicalAlertActor since #987 (historical rows hold the 75 legacy strings — never rewritten)
  // ─── B-GOV-INTEGRITY-1 (F3b, 2026-07-10): resolve provenance ──────────────
  // Closure must be a RECORD, not an assertion. Two identity fields at DIFFERENT
  // trust levels — never merge them, or a claim launders into a fact:
  resolved_at: string | null;                      // ISO-8601 — when state → resolved
  resolved_by_claimed: string | null;              // what the CALLER passed (`--by`) — a CLAIM
  resolved_by_transport: ResolveTransport | null;  // the channel the resolve arrived through — CODE-DERIVED, never caller-supplied
  resolution_evidence: string | null;              // WHY the close is legitimate: a re-derivable reference token OR a sanctioned sentinel (validated, never free text)
  state: AlertState;
  category: AlertCategory;
  severity: AlertSeverity;
  title: string;
  body: string;
  metadata: Record<string, unknown>;
  /** Schema-reserved for future recurring health checks. Not used yet. */
  recurrence_interval_seconds: number | null;
  /** B-NEW-51 (2026-06-02): optional de-duplication key. When set, `addAlert`
   * suppresses creating a NEW alert if a NON-terminal alert (scheduled |
   * active | acknowledged) with the same key already exists — collapsing a
   * repeating condition (e.g. a cron job that's stale every 15-min verifier
   * cycle) into a single alert instead of one per cycle. Absent/undefined on
   * pre-B-NEW-51 alerts and on callers that don't pass one (no dedup → legacy
   * behavior). A `resolved` same-key alert does NOT block a fresh one. */
  dedupe_key?: string | null;
}

/**
 * B-XSTOCK-SCAN-STALLS design B (KD-276): a row as the store hands it out — DEEP-FROZEN, so no caller can change a
 * row the store has cached. Every write builds a new row (copy-on-write) instead of assigning into an old one. tsc
 * refuses a direct assignment into a view; the freeze makes any assignment tsc cannot see THROW (modules are strict).
 */
export type AlertView = Readonly<Omit<SystemAlert, 'metadata'>> & { readonly metadata: Readonly<Record<string, unknown>> };

// The per-write timing record (design B, P-2; KD-285 criterion (a)). One line per lock hold, appended after the
// lock is released, by EVERY process that writes through this module (the app, the CLI, the dispatcher), so the
// write count and lock-hold distribution survive a restart and cover every writer. Best-effort: a failure to record
// never fails the alert write.
// `outcome` is 'held' for an acquisition that entered and 'refused' for one that never did (the lock module throws
// and logs nothing itself), so a write lost to a lock timeout is a counted line, not a silence (Langston
// 1587093172847124522, KD-285 (b')). `role` names the writing program (the script basename, or DT_ALERT_WRITER_ROLE
// when set) so a reader can separate the engine's holds ("index.js") from the scripts'. It separates PROCESSES, not
// writers: the dispatcher timer and the CLI both run scripts/system-alerts.ts and share one role string (Langston
// 1587100024188440597 item 2). The population is acquisitions through withLock here, not every acquisition on the
// file: the watchdog store takes the same lock and records nothing. The read: scripts/alert-timing-read.py.
export const ALERT_TIMING_FILE = `${ALERTS_FILE.replace(/\.jsonl$/, '')}.timing.jsonl`;
const ALERT_WRITER_ROLE = process.env.DT_ALERT_WRITER_ROLE || path.basename(process.argv[1] ?? '') || 'unknown';

function recordLockTiming(
  op: string, outcome: 'held' | 'refused', waitMs: number, holdMs: number, wrote: boolean, rows: number, bytes: number,
): void {
  try {
    fs.appendFileSync(ALERT_TIMING_FILE, `${JSON.stringify({
      at: new Date().toISOString(), pid: process.pid, role: ALERT_WRITER_ROLE, op, outcome, wrote,
      wait_ms: Math.round(waitMs * 10) / 10, hold_ms: Math.round(holdMs * 10) / 10, rows, bytes,
    })}\n`);
  } catch (err) {
    console.warn(`[ALERT_STORE][TIMING_UNRECORDED] op=${op} ${(err as Error).message}`);
  }
}

// What the current lock holder wrote, read by withLock's timing line. Only the lock holder sets it, and the lock is
// held by at most one operation of this process at a time, so one module-level slot is enough.
let lastWrite: { rows: number; bytes: number } | null = null;

// Contention yields the event loop, including for the trading process's API.
async function withLock<T>(op: string, fn: () => T | Promise<T>): Promise<T> {
  const asked = performance.now();
  let entered = 0;
  let left = 0;
  let wrote: { rows: number; bytes: number } | null = null;
  try {
    return await withAlertFileLock(ALERTS_FILE, async () => {
      entered = performance.now();
      lastWrite = null;
      try {
        return await fn();
      } finally {
        left = performance.now();
        wrote = lastWrite;
        lastWrite = null;
      }
    });
  } finally {
    if (entered > 0) {
      const w = wrote as { rows: number; bytes: number } | null;
      recordLockTiming(op, 'held', entered - asked, left - entered, w !== null, w?.rows ?? 0, w?.bytes ?? 0);
    } else {
      // Never entered: the lock module threw (its wait expired) before fn ran. Record the refusal, then let the
      // throw propagate unchanged to the caller.
      recordLockTiming(op, 'refused', performance.now() - asked, 0, false, 0, 0);
    }
  }
}

// ─── Read / parse with skip-on-error resilience ────────────────────────────

function ensureFileExists(): void {
  if (!fs.existsSync(ALERTS_FILE)) {
    fs.mkdirSync(path.dirname(ALERTS_FILE), { recursive: true });
    fs.writeFileSync(ALERTS_FILE, '', { flag: 'a' }); // create empty if absent
  }
}

// ─── Design B1/B2: the parse cache and the cached lines ─────────────────────
//
// B1. Every writer replaces this file by temp-file-and-rename (writeAllAlertsAtomic below, the watchdog store's
// writeDurably, and the CLI through this module), so any change gives the file a new inode. One in-process snapshot
// is keyed on the file's identity {dev, ino, size, mtimeNs}: same identity → the parsed rows are reused; different →
// parse once. After its own write the store stats the renamed file under the lock and installs the rows it wrote, so
// a burst of N writes in one process parses the file once, not N times.
// B2. Each cached row carries its line — the exact bytes read, or the stringify of a row this process wrote — so a
// write joins cached lines and stringifies only the rows it changed.
interface StoreIdentity { dev: bigint; ino: bigint; size: bigint; mtimeNs: bigint }
interface StoreSnapshot { identity: StoreIdentity; rows: readonly AlertView[] }
let snapshot: StoreSnapshot | null = null;
const lineOf = new WeakMap<object, string>();

/** Test hook (P-2): counts of full parses and of row stringifies done by this module since the last reset. */
export const __alertStoreCounters__ = { parses: 0, stringifies: 0, disableCache: false };

function identityOf(st: fs.BigIntStats): StoreIdentity {
  return { dev: st.dev, ino: st.ino, size: st.size, mtimeNs: st.mtimeNs };
}

function sameIdentity(a: StoreIdentity, b: StoreIdentity): boolean {
  return a.dev === b.dev && a.ino === b.ino && a.size === b.size && a.mtimeNs === b.mtimeNs;
}

function deepFreeze<T>(value: T): T {
  if (value !== null && typeof value === 'object') {
    Object.freeze(value);
    for (const child of Object.values(value as Record<string, unknown>)) deepFreeze(child);
  }
  return value;
}

/**
 * The one way a changed or new row enters the store: serialised once, then RE-PARSED, so the cached row is exactly
 * what a fresh read of the file would give (a Date becomes its string, an undefined field drops) — P-2's equivalence
 * is on parsed rows. The row is frozen and its line cached.
 */
function materialize(row: SystemAlert | AlertView): AlertView {
  const line = JSON.stringify(row);
  __alertStoreCounters__.stringifies++;
  const view = deepFreeze(JSON.parse(line)) as AlertView;
  lineOf.set(view, line);
  return view;
}

function parseAlertLines(raw: string): AlertView[] {
  __alertStoreCounters__.parses++;
  const lines = raw.split('\n').filter((l) => l.trim().length > 0);
  const result: AlertView[] = [];
  let skipped = 0;
  for (const [idx, line] of lines.entries()) {
    try {
      const entry = JSON.parse(line) as SystemAlert;
      // Minimal shape validation — skip if required fields missing
      if (!entry.id || !entry.state || !entry.triggers_at) {
        skipped++;
        continue;
      }
      lineOf.set(entry, line);
      result.push(deepFreeze(entry) as AlertView);
    } catch (_err) {
      skipped++;
      // Don't spam if many lines bad; one warning is enough
      if (skipped === 1) {
        console.warn(`[system-alerts] skipping malformed JSONL line ${idx + 1} (and potentially more)`);
      }
    }
  }
  return result;
}

/**
 * Read all alerts from the file. Malformed lines are SKIPPED with a warning,
 * not aborted. If the file doesn't exist returns []. Used by readers (CLI list,
 * API GET, per-turn AI check). The rows are frozen and shared with the store's
 * cache: copy one (`{ ...row }`) before changing it.
 */
export function readAllAlerts(): readonly AlertView[] {
  let fd: number;
  try {
    fd = fs.openSync(ALERTS_FILE, 'r');
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw err;
  }
  try {
    // The identity is read from the SAME open file the bytes come from, so a rename between the two cannot pair one
    // file's identity with another file's rows.
    const identity = identityOf(fs.fstatSync(fd, { bigint: true }));
    if (!__alertStoreCounters__.disableCache && snapshot && sameIdentity(snapshot.identity, identity)) return snapshot.rows;
    const rows = Object.freeze(parseAlertLines(fs.readFileSync(fd, 'utf-8')));
    snapshot = { identity, rows };
    return rows;
  } finally {
    fs.closeSync(fd);
  }
}

export type AlertDedupeState = 'absent' | 'nonterminal' | 'resolved' | 'indeterminate';

/**
 * Classify the durable history for one exact dedupe key. Callers that already
 * attempted resolution use this to distinguish "no alert ever existed" from
 * "a prior attempt resolved it but its downstream provenance write failed".
 *
 * Design B r2 §2: resolved rows older than the compaction age live in the archive, so a key absent from the live file
 * is looked up there. `'indeterminate'` means the archive could not be read: the key's history is unknown, and every
 * caller must decide what that means for it (each caller is an exhaustive switch, so a new state fails the build).
 */
export function getAlertDedupeState(dedupeKey: string): AlertDedupeState {
  const matching = readAllAlerts().filter((alert) => alert.dedupe_key === dedupeKey);
  if (matching.some((alert) => alert.state !== 'resolved')) return 'nonterminal';
  if (matching.some((alert) => alert.state === 'resolved')) return 'resolved';
  const archived = lookupArchive<SystemAlert>(ALERTS_FILE, { key: dedupeKey });
  switch (archived.kind) {
    case 'found': return 'resolved';
    case 'absent': return 'absent';
    case 'indeterminate':
      noteArchiveUnreadable(archived.reason);
      return 'indeterminate';
    default: return assertNever(archived);
  }
}

function assertNever(x: never): never {
  throw new Error(`unhandled case: ${JSON.stringify(x)}`);
}

/**
 * Design B r2 §1 + ruling C2: look an id up in the archive (a by-id write found no live row). The CLI and the route
 * use it to say "archived (resolved <date>)" or "could not determine" instead of "not found".
 */
export function findArchivedAlert(id: string): ArchiveLookup<AlertView> {
  const archived = lookupArchive<SystemAlert>(ALERTS_FILE, { id });
  if (archived.kind === 'found') return { kind: 'found', row: deepFreeze(archived.row) as AlertView };
  if (archived.kind === 'indeterminate') noteArchiveUnreadable(archived.reason);
  return archived;
}

/**
 * The shared two-file reader (design B r2 §1): every row in the archive, then the live file; the last row per id wins.
 * For readers of WHOLE history only (the resolved list, evidence scripts). Throws AlertArchiveUnreadable when the
 * archive cannot be read — a whole-history reader must not silently report the live file alone.
 */
export function readAlertsWithArchive(): readonly AlertView[] {
  let archived: SystemAlert[];
  try {
    archived = readArchiveRows<SystemAlert>(ALERTS_FILE);
  } catch (err) {
    if (err instanceof AlertArchiveUnreadable) noteArchiveUnreadable(err.reason);
    throw err;
  }
  const live = readAllAlerts();
  const liveIds = new Set(live.map((a) => a.id));
  const lastArchived = new Map<string, SystemAlert>();
  for (const row of archived) if (!liveIds.has(row.id)) lastArchived.set(row.id, row);
  return Object.freeze([...[...lastArchived.values()].map((r) => deepFreeze(r) as AlertView), ...live]);
}

// Ruling C3: an unreadable archive raises a durable keyed page. It is NOT one_shot, so writing it never reads the
// archive (its dedupe reads live rows only) and cannot recurse. One attempt per process per 10 minutes; the dedupe
// key collapses repeats across processes. Raised after the current call returns, never inside a store write.
export const ARCHIVE_UNREADABLE_KEY = 'alert-archive-unreadable';
const ARCHIVE_UNREADABLE_DEBOUNCE_MS = 10 * 60_000;
let archiveUnreadableNotedAt = -Infinity;
// Langston Gate A C-3: the page is scheduled, not awaited (it may need the store lock the caller holds). A process that
// exits right after a refusal would drop it, so every exit path that can follow an archive lookup awaits this first.
let pendingArchivePage: Promise<void> = Promise.resolve();

/** Await the archive-unreadable page this process has scheduled, if any. Call before process.exit after a refusal. */
export function flushArchiveUnreadablePage(): Promise<void> {
  return pendingArchivePage;
}

function noteArchiveUnreadable(reason: string): void {
  console.warn(`[ALERT_ARCHIVE][UNREADABLE] reason=${reason}`);
  const now = Date.now();
  if (now - archiveUnreadableNotedAt < ARCHIVE_UNREADABLE_DEBOUNCE_MS) return;
  archiveUnreadableNotedAt = now;
  pendingArchivePage = new Promise<void>((done) => setImmediate(() => {
    addAlert({
      triggers_at: new Date(now),
      category: 'breakage',
      severity: 'critical',
      title: 'Alert archive unreadable — one-shot suppression and cron catch-up decisions are refusing',
      body: `The resolved-alert archive could not be read (${reason}). While it stays unreadable: one_shot alert ` +
        `creation throws, the cron catch-up runner holds its carrier (fails closed), and the #707 verdict runner and ` +
        `the b75 retention sweep refuse their runs, so retention stops. Owner CC-C. Resolve once a lookup succeeds.`,
      metadata: { owner: 'cc-c', reason, source: 'system-alert-archive' },
      dedupe_key: ARCHIVE_UNREADABLE_KEY,
    }).catch((err) => console.error(`[ALERT_ARCHIVE][UNREADABLE] page write failed: ${String(err)}`)).finally(done);
  }));
}

/** Test hook: let the next unreadable lookup raise the page again. */
export function __resetArchiveUnreadableDebounce__(): void {
  archiveUnreadableNotedAt = -Infinity;
}

/**
 * B2: join the cached line of every unchanged row; stringify only a row with no cached line (a row read through a
 * path other than this module's parse). Every row this module changes went through materialize(), so it has one.
 */
function serializeAlerts(alerts: readonly AlertView[]): string {
  const lines = alerts.map((a) => {
    let line = lineOf.get(a);
    if (line === undefined) {
      line = JSON.stringify(a);
      __alertStoreCounters__.stringifies++;
      lineOf.set(a, line);
    }
    return line;
  });
  return lines.join('\n') + (alerts.length > 0 ? '\n' : '');
}

/**
 * After this process's own write, still under the lock: install the rows it wrote as the snapshot (B1).
 * `identity` is the identity of the exact file that was written, or null when it cannot be proven — then the snapshot is
 * dropped and the next read parses, which costs one parse and is never wrong.
 */
function installWritten(alerts: readonly AlertView[], bytes: number, identity: StoreIdentity | null): void {
  const rows = Object.freeze(alerts.slice());
  snapshot = identity ? { identity, rows } : null;
  lastWrite = { rows: rows.length, bytes };
}

/**
 * Atomic whole-file rewrite via tmpfile-rename. Always called inside withLock().
 * The identity is taken from the temp file's own descriptor BEFORE the rename (a rename keeps device, inode, size and
 * mtime), never by looking the path up afterwards: a writer that ignores the lock could swap the path in between, and
 * the snapshot would then pair that file's identity with these rows.
 */
function writeAllAlertsAtomic(alerts: readonly AlertView[]): void {
  const tmp = `${ALERTS_FILE}.tmp.${process.pid}.${Date.now()}`;
  const content = serializeAlerts(alerts);
  const fd = fs.openSync(tmp, 'w', 0o644);
  let identity: StoreIdentity;
  try {
    fs.writeFileSync(fd, content);
    identity = identityOf(fs.fstatSync(fd, { bigint: true }));
  } finally {
    fs.closeSync(fd);
  }
  fs.renameSync(tmp, ALERTS_FILE);
  installWritten(alerts, Buffer.byteLength(content), identity);
}

/**
 * The same rewrite with fsync of the file and its folder (the watchdog's receipt path). Inside withLock().
 * `writeDurably` owns its descriptor, so the identity is read by path after it returns and is accepted only when the
 * size matches what was written; otherwise the snapshot is dropped. Residual, stated: a lock-ignoring writer that
 * renames an equal-size file into place in that gap leaves one stale cached read until the file next changes.
 */
async function writeAllAlertsDurable(alerts: readonly AlertView[]): Promise<void> {
  const content = serializeAlerts(alerts);
  const bytes = Buffer.byteLength(content);
  await writeDurably(ALERTS_FILE, content);
  const st = fs.statSync(ALERTS_FILE, { bigint: true });
  installWritten(alerts, bytes, st.size === BigInt(bytes) ? identityOf(st) : null);
}

/** Replace the row at `at` with `next` (copy-on-write): a new array, every other row the same frozen object. */
function replaceAt(all: readonly AlertView[], at: number, next: AlertView): AlertView[] {
  const out = all.slice();
  out[at] = next;
  return out;
}

// ─── Public mutating API (all under lock) ──────────────────────────────────

export interface AddAlertOptions {
  triggers_at: string | Date;
  // Accepts a raw string so the CLI can pass unvalidated input WITHOUT a cast
  // (OBJ-4); addAlert() validates it via assertCategoryCreatable and throws on
  // an off-SSOT value. Internal typed callers passing an AlertCategory literal
  // remain assignable.
  category: AlertCategory | string;
  severity: AlertSeverity;
  title: string;
  body: string;
  metadata?: Record<string, unknown>;
  recurrence_interval_seconds?: number | null;
  /** B-NEW-51: when set, suppress creating a new alert if a non-terminal
   * (scheduled/active/acknowledged) alert with the same key already exists. */
  dedupe_key?: string;
  /** Immutable event identity: a resolved row also suppresses re-creation.
   * Use only when the same key can never represent a later recurrence. */
  one_shot?: boolean;
}

/**
 * Insert a new alert. If `triggers_at` is in the past, the dispatcher will
 * promote it to active on its next run. State starts as `scheduled`.
 *
 * B-NEW-51 dedup: when `opts.dedupe_key` is provided and a NON-terminal alert
 * (state !== 'resolved') with the same `dedupe_key` already exists, no new
 * alert is written and the EXISTING one is returned. `one_shot` extends that
 * suppression to a resolved row for immutable event identities. Callers that
 * omit `dedupe_key` get the original always-append behavior.
 */
export async function addAlert(opts: AddAlertOptions): Promise<AlertView> {
  ensureFileExists();
  const triggersAtISO = typeof opts.triggers_at === 'string' ? opts.triggers_at : opts.triggers_at.toISOString();
  const entry: SystemAlert = {
    schema_version: 1,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
    triggers_at: triggersAtISO,
    fired_at: null,
    acknowledged_at: null,
    acknowledged_by: null,
    resolved_at: null,
    resolved_by_claimed: null,
    resolved_by_transport: null,
    resolution_evidence: null,
    state: 'scheduled',
    category: assertCategoryCreatable(opts.category), // OBJ-4: reject off-SSOT categories at creation

    severity: opts.severity,
    title: opts.title,
    body: opts.body,
    metadata: opts.metadata ?? {},
    recurrence_interval_seconds: opts.recurrence_interval_seconds ?? null,
    dedupe_key: opts.dedupe_key ?? null,
  };
  let result: AlertView | null = null;
  let unreadable: string | null = null;
  await withLock('add', () => {
    const all = readAllAlerts();
    if (opts.dedupe_key) {
      // Dedup: a non-resolved alert with the same key already represents this
      // condition. A one-shot key represents an immutable event, so its
      // resolved row also blocks re-creation.
      const existing = all.find((a) =>
        a.dedupe_key === opts.dedupe_key
        && (opts.one_shot === true || a.state !== 'resolved'));
      if (existing) {
        result = existing;
        return;
      }
      // Design B r2 §2: a one-shot key's resolved row may have been archived. Absent from the live file ⇒ look in
      // the archive; found ⇒ suppressed exactly as a live resolved row; unreadable ⇒ refuse (never write a duplicate
      // of an event that may already have been recorded).
      if (opts.one_shot === true) {
        const archived = lookupArchive<SystemAlert>(ALERTS_FILE, { key: opts.dedupe_key });
        if (archived.kind === 'found') {
          result = deepFreeze(archived.row) as AlertView;
          return;
        }
        if (archived.kind === 'indeterminate') {
          unreadable = archived.reason;
          return;
        }
      }
    }
    const written = materialize(entry);
    writeAllAlertsAtomic([...all, written]);
    result = written;
  });
  if (unreadable !== null) {
    noteArchiveUnreadable(unreadable);
    throw new AlertArchiveUnreadable(unreadable);
  }
  return result as unknown as AlertView;
}

/**
 * Dispatcher invocation: promote `scheduled` entries whose `triggers_at <= NOW()`
 * to `active`. Returns the entries that were promoted (so callers can fire
 * the Discord alerts-webhook notification etc.).
 *
 * Idempotency: state mutation persists even if subsequent post-promotion steps
 * (e.g. the Discord push) fail — caller handles push errors separately.
 */
export async function fireDue(nowMs: number = Date.now()): Promise<AlertView[]> {
  ensureFileExists();
  const promoted: AlertView[] = [];
  await withLock('fire', () => {
    const all = readAllAlerts();
    const nowISO = new Date(nowMs).toISOString();
    // Copy-on-write (design B2): a promoted row is a NEW frozen row; every other row is the same cached object.
    const next = all.map((entry) => {
      if (entry.state !== 'scheduled' || entry.triggers_at > nowISO) return entry;
      const fired = materialize({ ...entry, state: 'active', fired_at: nowISO });
      promoted.push(fired);
      return fired;
    });
    if (promoted.length > 0) writeAllAlertsAtomic(next);
  });
  return promoted;
}

/**
 * Mark an alert as acknowledged. `by` must normalise into ALERT_ACTORS (#987) —
 * refused before any file or lock is touched; the CANONICAL value is written.
 * Returns the updated alert, or null if not found.
 */
export async function ackAlert(id: string, by: string): Promise<AlertView | null> {
  const actor = assertAlertActor(by); // #987: before ensureFileExists/withLock, like the evidence gate
  ensureFileExists();
  let result: AlertView | null = null;
  await withLock('ack', () => {
    const all = readAllAlerts();
    const at = all.findIndex((a) => a.id === id);
    if (at < 0) return;
    const found = all[at];
    if (found.state === 'active') {
      const acked = materialize({
        ...found, state: 'acknowledged', acknowledged_at: new Date().toISOString(), acknowledged_by: actor,
      });
      writeAllAlertsAtomic(replaceAt(all, at, acked));
      result = acked;
    } else {
      // Idempotent — if already acknowledged or resolved, return current state
      result = found;
    }
  });
  return result;
}

function stampResolution(row: SystemAlert | AlertView, actor: CanonicalAlertActor, evidence: string, transport: ResolveTransport): SystemAlert {
  const now = new Date().toISOString();
  return {
    ...row,
    state: 'resolved',
    resolved_at: now,
    resolved_by_claimed: actor,
    resolved_by_transport: transport,
    resolution_evidence: evidence.trim(),
    ...(row.acknowledged_at ? {} : { acknowledged_at: now, acknowledged_by: actor }),
  };
}

/**
 * Mark an alert as resolved (terminal state — kept for history but won't
 * surface). Use when the underlying condition is fully closed.
 */
export async function resolveAlert(
  id: string,
  by: string,
  evidence: string,
  transport: ResolveTransport,
): Promise<AlertView | null> {
  // B-ALERT-ACTOR-ALLOWLIST (#987): identity is gated first, before any file or
  // lock — a repeat resolve (the checker re-resolves by design) is bound too.
  const actor = assertAlertActor(by);
  if (actor === 'staging-liveness-watchdog') {
    throw new Error('Watchdog resolution requires the receipt-gated watchdog-recover command');
  }
  // B-GOV-INTEGRITY-1 (F3b): closure is a RECORD, not a state flag. The hard
  // evidence gate is enforced HERE (not only in the CLI) so EVERY resolve path —
  // CLI, dispatcher, API, governance-checker — is bound by it. A close with no
  // legitimate basis is refused, loudly, before any write. The refused value is
  // NOT echoed (#987 L1: the poller's benign-failure regex would swallow it).
  // Length is taken BEFORE the guard: inside the false branch the type guard has
  // narrowed `evidence` to `never`, so `.length` there is a tsc error.
  const evidenceLength = typeof evidence === 'string' ? evidence.length : 0;
  if (!isValidResolutionEvidence(evidence)) {
    throw new Error(
      // (#987 L1, second reader: the id is caller-typed on the CLI path too — an id of
      // "already" would have matched the poller's benign regex. Not echoed either.)
      `resolveAlert: resolution_evidence rejected — must be a reference token ` +
      `(path:line | sha | uuid | §/#ref) or a sanctioned sentinel ` +
      `(${RESOLUTION_EVIDENCE_SENTINELS.join(' | ')}). Got ${evidenceLength} chars (not echoed).`,
    );
  }
  ensureFileExists();
  let result: AlertView | null = null;
  await withLock('resolve', () => {
    const all = readAllAlerts();
    const at = all.findIndex((a) => a.id === id);
    if (at < 0) return;
    const resolved = materialize(stampResolution(all[at], actor, evidence, transport));
    writeAllAlertsAtomic(replaceAt(all, at, resolved));
    result = resolved;
  });
  return result;
}

export function resolveReceivedWatchdogAlert(key: string, attemptId: string): Promise<SystemAlert | null> {
  const actor = assertAlertActor('staging-liveness-watchdog');
  return recoverWatchdogAttempt(ALERTS_FILE, key, attemptId, (row, evidence) => {
    if (!isValidResolutionEvidence(evidence)) throw new Error('Invalid durable watchdog recovery evidence');
    return stampResolution(row, actor, evidence, 'cli');
  });
}

/**
 * B-GOV-INTEGRITY-1 OBJ-2 — one-shot backfill of resolve provenance onto the
 * historical resolved rows that predate F3b. Kept HERE (not in the migration
 * script) so the lock + atomic-write discipline lives in one place. Called only
 * by `scripts/b-gov-integrity-1-backfill-resolve-provenance.ts`.
 *
 * HONEST-ONLY: adds `resolution_evidence` (a sanctioned sentinel) + a
 * reconstructed `resolved_at` (from acknowledged_at, else null) + the existing
 * `acknowledged_by` as the claimed identity. Transport stays NULL — the channel
 * was never recorded and null is the truthful "unknown" (a typed enum has no
 * honest slot for a backfill marker). Idempotent + no-clobber: any row already
 * carrying provenance is left untouched.
 */
export async function __backfillResolveProvenance__(
  opts: { evidence: ResolutionEvidenceSentinel },
): Promise<{ backfilled: number }> {
  ensureFileExists();
  let backfilled = 0;
  await withLock('backfill', () => {
    const all = readAllAlerts();
    const next = all.map((a) => {
      if (a.state !== 'resolved') return a;
      const hasProvenance =
        a.resolved_at != null || a.resolved_by_claimed != null ||
        a.resolved_by_transport != null || a.resolution_evidence != null;
      if (hasProvenance) return a; // no-clobber
      backfilled++;
      return materialize(backfillProvenance(a, opts.evidence));
    });
    if (backfilled > 0) writeAllAlertsAtomic(next);
  });
  return { backfilled };
}

/**
 * The backfill rule as one pure function, so the compactor applies the SAME rule to an unbackfilled resolved row it
 * archives (design B r2 §1: the archive must not carry a row the backfill would have changed).
 */
export function backfillProvenance(a: SystemAlert | AlertView, evidence: ResolutionEvidenceSentinel): SystemAlert {
  return {
    ...a,
    resolved_at: a.acknowledged_at ?? null,          // reconstruction, never minted
    resolved_by_claimed: a.acknowledged_by ?? null,  // the only identity we have
    resolved_by_transport: null,                     // honest unknown
    resolution_evidence: evidence,                   // sanctioned sentinel
  };
}

// ─── Design B r2 §4 + ruling §9: compaction ─────────────────────────────────
//
// Resolved rows older than COMPACTION_AGE_MS move from the live file to the append-only archive, so the live file is
// sized by a week of alerts, not by all history. Everything slow happens OUTSIDE the store lock: select, apply the
// backfill rule, append to the archive and fsync, build the full index from the fsynced archive into a temp file.
// The lock holds only: re-read live, drop each row whose current line is byte-identical to the line selected (a row
// that changed after selection stays live and goes next time), rename the index, rename the live file. The hold is
// bounded by the live file's size, which the oversize alarm watches; the binding limit is the lock's 5 s wait.
// A crash anywhere leaves every row in live, archive or both; readers take the last row per id, so both is harmless.
// Single-flight across processes (the watchdog's child and a hand-run `compact` alike) by an O_EXCL lock file.
export const COMPACTION_AGE_MS = 7 * 24 * 3_600_000;
export const COMPACTION_BACKFILL_EVIDENCE: ResolutionEvidenceSentinel = 'provenance-unknown-pre-F3b';

export class CompactionInFlight extends Error {
  constructor(holder: string) {
    super(`alert compaction already running (${holder})`);
    this.name = 'CompactionInFlight';
  }
}

export interface CompactionResult {
  selected: number;          // rows chosen outside the lock
  moved: number;             // rows dropped from live inside the lock
  changedAfterSelection: number; // selected but changed before the swap, kept live
  pinned: number;            // old resolved rows kept live because a watchdog state file names them
  liveRows: number;
  liveBytes: number;
  archiveBytes: number;
  outsideMs: number;
  lockedMs: number;
  tornBytesTruncated: number;
}

/** The time a resolved row is aged by: its resolution, else the latest time it carries (pre-F3b rows lack one). */
function resolvedAgeAnchorMs(a: AlertView | SystemAlert): number {
  const candidates = [a.resolved_at, a.acknowledged_at, a.fired_at, a.triggers_at, a.created_at]
    .map((t) => (t ? Date.parse(t) : NaN)).filter((n) => Number.isFinite(n));
  if (a.resolved_at && Number.isFinite(Date.parse(a.resolved_at))) return Date.parse(a.resolved_at);
  return candidates.length > 0 ? Math.max(...candidates) : Date.now();
}

function compactionLockPath(): string {
  return `${ALERTS_FILE.replace(/\.jsonl$/, '')}.compact.lock`;
}

function takeCompactionLock(): () => void {
  const lockPath = compactionLockPath();
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const fd = fs.openSync(lockPath, 'wx', 0o644);
      fs.writeFileSync(fd, JSON.stringify({ pid: process.pid, at: new Date().toISOString(), role: ALERT_WRITER_ROLE }));
      fs.closeSync(fd);
      return () => { try { fs.unlinkSync(lockPath); } catch { /* already gone */ } };
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== 'EEXIST') throw err;
      let holder: { pid?: number } = {};
      try { holder = JSON.parse(fs.readFileSync(lockPath, 'utf8')); } catch { /* unreadable ⇒ treated as live */ }
      const alive = typeof holder.pid === 'number' && (() => {
        try { process.kill(holder.pid, 0); return true; } catch (e) { return (e as NodeJS.ErrnoException).code === 'EPERM'; }
      })();
      if (alive || typeof holder.pid !== 'number' || attempt > 0) throw new CompactionInFlight(fs.readFileSync(lockPath, 'utf8'));
      fs.unlinkSync(lockPath); // the holder's process is gone: a crashed compaction
    }
  }
  throw new CompactionInFlight('unreachable');
}

// Same rule as the watchdog store's syncDirectory: a directory fsync exists on Linux (staging); elsewhere it is skipped.
function fsyncDir(dir: string): void {
  if (process.platform !== 'linux') return;
  const fd = fs.openSync(dir, 'r');
  try { fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
}

export async function compactAlertStore(
  opts: { nowMs?: number; ageMs?: number; pinnedIds?: ReadonlySet<string> } = {},
): Promise<CompactionResult> {
  const nowMs = opts.nowMs ?? Date.now();
  const cutoff = nowMs - (opts.ageMs ?? COMPACTION_AGE_MS);
  const release = takeCompactionLock();
  // Gate B nit (ii): declared outside the try so the finally can remove a temp index stranded by a throw.
  let indexTmp: string | null = null;
  try {
    ensureFileExists();
    const t0 = performance.now();
    const pinnedIds = opts.pinnedIds ?? await listWatchdogPinnedIds(ALERTS_FILE);
    const { archive, index } = archivePathsFor(ALERTS_FILE);
    const dir = path.dirname(ALERTS_FILE);

    // A torn final segment (a crashed append) is cut back to the last complete line before this append. Every row in
    // it is still live, because live drops a row only after its archive line is complete and fsynced.
    let tornBytesTruncated = 0;
    if (fs.existsSync(archive)) {
      const buf = fs.readFileSync(archive);
      const { end } = scanArchiveBytes(buf, 0); // throws AlertArchiveUnreadable on a bad complete line ⇒ refuse
      if (end < buf.length) {
        tornBytesTruncated = buf.length - end;
        fs.truncateSync(archive, end);
      }
    }

    const live = readAllAlerts();
    const selectedLine = new Map<string, string>(); // id → the live line as read at selection
    const archiveLines: string[] = [];
    let pinned = 0;
    for (const row of live) {
      if (row.state !== 'resolved') continue;
      const hasProvenance = row.resolved_at != null || row.resolved_by_claimed != null ||
        row.resolved_by_transport != null || row.resolution_evidence != null;
      const toArchive = hasProvenance ? row : backfillProvenance(row, COMPACTION_BACKFILL_EVIDENCE);
      if (resolvedAgeAnchorMs(toArchive) > cutoff) continue;
      if (pinnedIds.has(row.id)) { pinned++; continue; }
      const liveLine = lineOf.get(row) ?? JSON.stringify(row);
      selectedLine.set(row.id, liveLine);
      archiveLines.push(hasProvenance ? liveLine : JSON.stringify(toArchive));
    }

    if (archiveLines.length > 0) {
      const fd = fs.openSync(archive, 'a', 0o644);
      try {
        fs.writeSync(fd, archiveLines.join('\n') + '\n');
        fs.fsyncSync(fd);
      } finally {
        fs.closeSync(fd);
      }
      fsyncDir(dir);
    }
    // The index is rebuilt in full from the fsynced archive, outside the lock, into a temp file.
    if (fs.existsSync(archive)) {
      indexTmp = `${index}.tmp.${process.pid}.${Date.now()}`;
      await writeDurably(indexTmp, JSON.stringify(buildArchiveIndex(ALERTS_FILE)));
    }
    const outsideMs = performance.now() - t0;

    let moved = 0;
    let changedAfterSelection = 0;
    let lockedMs = 0;
    let liveRows = live.length;
    let liveBytes = 0;
    await withLock('compact', () => {
      const t1 = performance.now();
      const current = readAllAlerts();
      const kept: AlertView[] = [];
      for (const row of current) {
        const sel = selectedLine.get(row.id);
        if (sel !== undefined && (lineOf.get(row) ?? JSON.stringify(row)) === sel) { moved++; continue; }
        if (sel !== undefined) changedAfterSelection++;
        kept.push(row);
      }
      if (indexTmp) fs.renameSync(indexTmp, index);
      indexTmp = null;
      if (moved > 0) writeAllAlertsAtomic(kept);
      liveRows = kept.length;
      liveBytes = fs.statSync(ALERTS_FILE).size;
      lockedMs = performance.now() - t1;
    });
    return {
      selected: selectedLine.size, moved, changedAfterSelection, pinned, liveRows, liveBytes,
      archiveBytes: fs.existsSync(archive) ? fs.statSync(archive).size : 0,
      outsideMs: Math.round(outsideMs * 10) / 10, lockedMs: Math.round(lockedMs * 10) / 10, tornBytesTruncated,
    };
  } catch (err) {
    // Gate B nit (i): compaction reads the whole archive daily, so an unreadable archive found here raises the same
    // durable page a reader's discovery does, not only the watchdog's journal line. The CLI awaits it before exit.
    if (err instanceof AlertArchiveUnreadable) noteArchiveUnreadable(err.reason);
    throw err;
  } finally {
    if (indexTmp) { try { fs.unlinkSync(indexTmp); } catch { /* best-effort */ } }
    release();
  }
}

// ─── Design B r2 §5: the two compaction alarms ──────────────────────────────
// The live file is sized by seven days of alerts, not a constant. After every successful compaction the live file is
// checked against the sizing assumption (about 2× the first compaction's 1,202 rows / 2,013,813 B); and a compaction
// that has not succeeded for 48 h raises its own alarm. Both are written by the CLI process that ran the compaction,
// never from inside a store write, and each clears itself on the next run that comes back healthy.
export const ALERT_STORE_OVERSIZE_KEY = 'alert-store-oversize';
export const ALERT_STORE_COMPACTION_STALE_KEY = 'alert-store-compaction-stale';
export const ALERT_STORE_MAX_ROWS = 2_500;
export const ALERT_STORE_MAX_BYTES = 4_000_000;
export const COMPACTION_STALE_MS = 48 * 3_600_000;

export interface CompactionState {
  firstAttemptAt: string | null; // the stale clock's start when no compaction has ever succeeded
  lastAttemptAt: string | null;
  lastSuccessAt: string | null;
}

function compactionStatePath(): string {
  return `${ALERTS_FILE.replace(/\.jsonl$/, '')}.compaction-state.json`;
}

/** The compaction record. A missing file is the never-run state; an unreadable one throws (never read as "fresh"). */
export function readCompactionState(): CompactionState {
  const p = compactionStatePath();
  if (!fs.existsSync(p)) return { firstAttemptAt: null, lastAttemptAt: null, lastSuccessAt: null };
  const raw = JSON.parse(fs.readFileSync(p, 'utf8')) as Partial<CompactionState>;
  return {
    firstAttemptAt: raw.firstAttemptAt ?? null,
    lastAttemptAt: raw.lastAttemptAt ?? null,
    lastSuccessAt: raw.lastSuccessAt ?? null,
  };
}

async function writeCompactionState(s: CompactionState): Promise<void> {
  const p = compactionStatePath();
  const tmp = `${p}.tmp.${process.pid}.${Date.now()}`;
  await writeDurably(tmp, JSON.stringify(s));
  fs.renameSync(tmp, p);
}

export type CompactionRunOutcome =
  | { kind: 'compacted'; runId: string; result: CompactionResult; oversize: boolean; staleRaised: boolean }
  | { kind: 'in-flight'; runId: string; holder: string; staleRaised: boolean };

/**
 * One compaction run as the CLI performs it (`system-alerts compact`): stamp the attempt, raise the stale alarm if the
 * last success is older than 48 h (checked BEFORE compacting, so a run that hangs and is killed still leaves the alarm),
 * compact, then on success record it, clear the stale alarm and judge the live size. `by` resolves the alarms this run
 * clears; the run id is the evidence reference. A compaction error propagates after the attempt and the stale check
 * are recorded; the caller reports it.
 */
export async function runCompactionWithAlarms(
  by: string, opts: { nowMs?: number; ageMs?: number; pinnedIds?: ReadonlySet<string> } = {},
): Promise<CompactionRunOutcome> {
  const actor = assertAlertActor(by);
  const nowMs = opts.nowMs ?? Date.now();
  const nowIso = new Date(nowMs).toISOString();
  const runId = crypto.randomUUID();
  const prior = readCompactionState();
  const state: CompactionState = { ...prior, firstAttemptAt: prior.firstAttemptAt ?? nowIso, lastAttemptAt: nowIso };
  await writeCompactionState(state);

  const clockStart = state.lastSuccessAt ?? state.firstAttemptAt!;
  const sinceMs = nowMs - Date.parse(clockStart);
  let staleRaised = false;
  if (sinceMs > COMPACTION_STALE_MS) {
    const hours = Math.floor(sinceMs / 3_600_000);
    await addAlert({
      triggers_at: new Date(nowMs),
      category: 'health_check',
      severity: 'warning',
      title: `Alert store compaction has not succeeded for ${hours} h`,
      body: `No alert-store compaction has succeeded since ${clockStart} (${state.lastSuccessAt ? 'last success' : 'first attempt, never succeeded'}). ` +
        `While it stays stale the live alert file grows past its seven-day sizing, and every alert write pays for the ` +
        `extra rows. Run \`npm run system-alerts -- compact --by <actor>\` on staging and read its result. Owner CC-C. ` +
        `Clears on the next successful compaction.`,
      metadata: { owner: 'cc-c', last_success_at: state.lastSuccessAt, first_attempt_at: state.firstAttemptAt, run_id: runId, source: 'system-alerts-compact' },
      dedupe_key: ALERT_STORE_COMPACTION_STALE_KEY,
    });
    staleRaised = true;
  }

  let result: CompactionResult;
  try {
    result = await compactAlertStore(opts);
  } catch (err) {
    if (err instanceof CompactionInFlight) return { kind: 'in-flight', runId, holder: err.message, staleRaised };
    throw err;
  }

  await writeCompactionState({ ...state, lastSuccessAt: new Date(Date.now()).toISOString() });
  const evidence = `compaction run ${runId}: live ${result.liveRows} rows / ${result.liveBytes} B`;
  await resolveAlertsByDedupeKey(ALERT_STORE_COMPACTION_STALE_KEY, actor, evidence, 'cli');

  const oversize = result.liveRows > ALERT_STORE_MAX_ROWS || result.liveBytes > ALERT_STORE_MAX_BYTES;
  if (oversize) {
    await addAlert({
      triggers_at: new Date(Date.now()),
      category: 'health_check',
      severity: 'warning',
      title: `Live alert file over its sizing after compaction: ${result.liveRows} rows / ${result.liveBytes} B`,
      body: `After compaction the live alert file holds ${result.liveRows} rows and ${result.liveBytes} bytes, above the ` +
        `sizing assumption of ${ALERT_STORE_MAX_ROWS} rows or ${ALERT_STORE_MAX_BYTES} bytes (about twice a normal week). ` +
        `Seven days of alerts no longer fit the size every alert write was measured at, so writes slow toward the ` +
        `freeze this store had before compaction. Find what minted the extra rows. Owner CC-C. Clears on the next ` +
        `compaction that comes back under.`,
      metadata: {
        owner: 'cc-c', live_rows: result.liveRows, live_bytes: result.liveBytes,
        max_rows: ALERT_STORE_MAX_ROWS, max_bytes: ALERT_STORE_MAX_BYTES, run_id: runId, source: 'system-alerts-compact',
      },
      dedupe_key: ALERT_STORE_OVERSIZE_KEY,
    });
  } else {
    await resolveAlertsByDedupeKey(ALERT_STORE_OVERSIZE_KEY, actor, evidence, 'cli');
  }
  return { kind: 'compacted', runId, result, oversize, staleRaised };
}

// ─── B-ALERT-PROTOCOL (#340): no-silent-drop stale-alert re-surface ─────────
//
// The closure guarantee: a diagnosed-but-unresolved alert must never rot. This
// is a PUSH mechanism (re-post + escalate), distinct from the pull-based §10.5
// per-turn check (we are NOT piling a second patch on that — Langston Step-1).
// Run from the dispatcher AFTER fireDue() (Langston Step-1 (d): same process,
// holds the same file lock, no sibling cron). Kept as a SEPARATE PURE function
// so the "exactly one re-surface per back-off window" invariant is unit-testable.
//
// Two-tier TTL (Langston Step-1 (b)): an `active` alert is UN-ACKED — nobody
// owns it yet, the worse state — so it re-surfaces at the SHORT TTL; an
// `acknowledged` (owned, being worked) alert gets a LONGER leash. Ack does NOT
// reset the staleness clock — only `resolve` stops re-surfacing. The back-off
// WIDENS each re-surface (1× → 2× → 4× TTL); the 2nd+ re-surface escalates to
// Kyle by name (once it's in front of him the forcing function is done — nudge,
// don't spam). `info` severity never pushes.

const HOUR_MS = 3_600_000;
/** Base TTL (ms) for the FIRST re-surface, by state then severity. */
export const RESURFACE_TTL_MS: Record<'active' | 'acknowledged', Record<'warning' | 'critical', number>> = {
  active: { critical: 2 * HOUR_MS, warning: 6 * HOUR_MS }, // un-acked = worse state = shorter fuse
  acknowledged: { critical: 4 * HOUR_MS, warning: 12 * HOUR_MS }, // owned + being worked = longer leash
};
// CAP the widening back-off (Langston Step-4 note): without it, an alert re-surfaced N× while
// unclaimed then acked jumps to baseTtl·2^N (e.g. 12h·2³ = 96h for a warning) — more leash than
// intended, and the doubling marches toward never-firing. Capping the multiplier bounds the max
// re-nudge interval (acked warning ≤ 48h, acked critical ≤ 16h) and keeps a steady nudge cadence.
export const RESURFACE_MAX_BACKOFF_MULT = 4;

export interface ResurfaceDecision {
  alert: AlertView;
  /** This is the Nth re-surface (1-based). */
  resurfaceCount: number;
  /** 2nd and later re-surfaces escalate to Kyle by name. */
  escalateToKyle: boolean;
}

/**
 * PURE: which non-resolved alerts are due to re-surface at `nowMs`. Does not
 * mutate — the caller posts each + calls markResurfaced(). The staleness clock
 * runs from `fired_at` (or a re-surface), NEVER from `acknowledged_at` (ack must
 * not reset it — only resolve stops re-surfacing); acking only swaps the alert
 * onto the longer-leash TTL tier.
 */
export function computeResurfaceStale(alerts: readonly AlertView[], nowMs: number = Date.now()): ResurfaceDecision[] {
  const out: ResurfaceDecision[] = [];
  for (const a of alerts) {
    if (a.state !== 'active' && a.state !== 'acknowledged') continue; // scheduled/resolved never re-surface
    if (a.severity === 'info') continue; // info never pushes
    const baseTtl = RESURFACE_TTL_MS[a.state][a.severity];
    const firedMs = a.fired_at ? Date.parse(a.fired_at) : Date.parse(a.created_at);
    const count = typeof a.metadata?.resurface_count === 'number' ? (a.metadata.resurface_count as number) : 0;
    const lastResurfacedAt = a.metadata?.last_resurfaced_at;
    const lastMs = typeof lastResurfacedAt === 'string' ? Date.parse(lastResurfacedAt) : firedMs;
    const gapMs = baseTtl * Math.min(Math.pow(2, count), RESURFACE_MAX_BACKOFF_MULT); // widening 1×→2×→4×, capped
    if (nowMs - lastMs >= gapMs) {
      out.push({ alert: a, resurfaceCount: count + 1, escalateToKyle: count >= 1 });
    }
  }
  return out;
}

/**
 * Record that an alert was re-surfaced: bump `metadata.resurface_count` + stamp
 * `metadata.last_resurfaced_at`. Under lock. Called by the dispatcher AFTER it
 * posts the re-surface. Returns the updated alert, or null if not found / now
 * resolved (a race where it resolved between compute and mark — skip).
 */
export async function markResurfaced(id: string, nowMs: number = Date.now()): Promise<AlertView | null> {
  ensureFileExists();
  let result: AlertView | null = null;
  await withLock('resurface', () => {
    const all = readAllAlerts();
    const at = all.findIndex((a) => a.id === id);
    const found = at < 0 ? undefined : all[at];
    if (!found || found.state === 'resolved') return; // resolved between compute+mark → don't re-stamp
    const count = typeof found.metadata?.resurface_count === 'number' ? (found.metadata.resurface_count as number) : 0;
    const marked = materialize({
      ...found,
      metadata: { ...found.metadata, resurface_count: count + 1, last_resurfaced_at: new Date(nowMs).toISOString() },
    });
    writeAllAlertsAtomic(replaceAt(all, at, marked));
    result = marked;
  });
  return result;
}

export interface ResurfaceResult {
  id: string;
  delivered: boolean;
  skipped?: 'resolved';
}

/**
 * Orchestrate one re-surface pass (B-ALERT-PROTOCOL #340 — reworked after Langston Step-4
 * CHANGES-NEEDED). For each stale alert: re-validate under a fresh read (skip if it RESOLVED
 * between the unlocked compute snapshot and now — the race fix, so a just-resolved alert can't
 * throw a bogus "STILL UNRESOLVED" post or a false Kyle escalation), DELIVER via the injected
 * sink, and **advance the back-off (markResurfaced) ONLY when delivery actually succeeded.**
 * An UNDELIVERED re-surface must NOT consume the window — otherwise the back-off marches toward
 * never-firing while zero notifications reach anyone (the inverted-guarantee bug). The `deliver`
 * sink is injected (the dispatcher owns the Discord alerts-webhook channel — the sole push sink since B-TELEGRAM-DECOMM-2) so this
 * orchestration is unit-testable without network IO.
 */
export async function processResurface(
  nowMs: number,
  deliver: (alert: AlertView, d: ResurfaceDecision) => Promise<boolean>,
): Promise<ResurfaceResult[]> {
  const out: ResurfaceResult[] = [];
  for (const d of computeResurfaceStale(readAllAlerts(), nowMs)) {
    const fresh = readAllAlerts().find((a) => a.id === d.alert.id);
    if (!fresh || fresh.state === 'resolved') {
      out.push({ id: d.alert.id, delivered: false, skipped: 'resolved' });
      continue;
    }
    const delivered = await deliver(fresh, d);
    if (delivered) await markResurfaced(d.alert.id, nowMs); // advance back-off ONLY on real delivery
    out.push({ id: d.alert.id, delivered });
  }
  return out;
}

// ─── Read accessors (no lock — concurrent reads are safe) ─────────────────

export interface ListAlertsOptions {
  state?: AlertState;
  // A filter, not a creation — accepts any category that can appear in stored
  // rows, INCLUDING grandfathered ones, so historical data is filterable.
  category?: AlertCategory | string;
  /** Design B r2 §1: read live + archive through the shared two-file reader. Throws AlertArchiveUnreadable when the
   * archive cannot be read: a whole-history reader must not silently show the live file alone. */
  includeArchive?: boolean;
}

export function listAlerts(opts: ListAlertsOptions = {}): readonly AlertView[] {
  let all = opts.includeArchive ? readAlertsWithArchive() : readAllAlerts();
  if (opts.state) all = all.filter((a) => a.state === opts.state);
  if (opts.category) all = all.filter((a) => a.category === opts.category);
  return all;
}

/**
 * Convenience: alerts that an AI per-turn check or the UI tab should surface.
 * These are unack'd active alerts whose `triggers_at` has already arrived.
 */
export function listSurfaceable(): AlertView[] {
  const nowISO = new Date().toISOString();
  return readAllAlerts().filter(
    (a) =>
      (a.state === 'active' || (a.state === 'scheduled' && a.triggers_at <= nowISO)) &&
      a.acknowledged_at === null,
  );
}

/**
 * B-VENUE-QUIET-ALERTING (#638, objective 7): resolve every NON-TERMINAL row carrying exactly `dedupeKey`, each through
 * `resolveAlert` so every gate applies (canonical actor, reference evidence, transport). The non-resolved dedupe on
 * `addAlert` makes more than one match impossible by construction; if it is ever seen, all are resolved and the anomaly is
 * logged. No match is a no-op. Returns the ids resolved.
 */
export async function resolveAlertsByDedupeKey(
  dedupeKey: string,
  by: string,
  evidence: string,
  transport: ResolveTransport,
): Promise<string[]> {
  const targets = readAllAlerts().filter((a) => a.dedupe_key === dedupeKey && a.state !== 'resolved');
  if (targets.length > 1) {
    console.error(`[RESOLVE_BY_KEY][MULTI_MATCH] key=${dedupeKey} n=${targets.length} — resolving all`);
  }
  const resolved: string[] = [];
  for (const t of targets) {
    const r = await resolveAlert(t.id, by, evidence, transport);
    if (r) resolved.push(r.id);
  }
  return resolved;
}

/**
 * B-DB-POOL-GUARD OBJ-5(c) (Langston C2, 2026-11-07): resolve EVERY non-terminal row whose dedupe key starts with
 * `prefix`, through `resolveAlert` (every gate applies). A key-per-value family (`app-unplanned-restart:<n>`) cannot use
 * the exact-key resolve: a second value before the clear would leave the first row unclearable. `excludeKeys` keeps
 * a sibling under the same prefix (the family's blind key) out of the clear. Returns the ids resolved.
 */
export async function resolveAlertsByDedupePrefix(
  prefix: string,
  by: string,
  evidence: string,
  transport: ResolveTransport,
  excludeKeys: ReadonlySet<string> = new Set(),
): Promise<string[]> {
  if (!prefix) throw new Error('resolveAlertsByDedupePrefix: empty prefix would match every keyed row');
  const targets = readAllAlerts().filter((a) => typeof a.dedupe_key === 'string' && a.dedupe_key.startsWith(prefix)
    && !excludeKeys.has(a.dedupe_key) && a.state !== 'resolved');
  const resolved: string[] = [];
  for (const t of targets) {
    const r = await resolveAlert(t.id, by, evidence, transport);
    if (r) resolved.push(r.id);
  }
  return resolved;
}

/**
 * Merge `patch` into a non-terminal row's metadata under the file lock. Used by
 * venue-quiet standing membership and watchdog delivery receipts. Returns null
 * when the row is missing or resolved.
 */
export async function mergeAlertMetadata(
  id: string,
  patch: Record<string, unknown> | ((current: Readonly<Record<string, unknown>>) => Record<string, unknown>),
  durable = false,
): Promise<AlertView | null> {
  ensureFileExists();
  let result: AlertView | null = null;
  await withLock('merge', async () => {
    const all = readAllAlerts();
    const at = all.findIndex((a) => a.id === id);
    const found = at < 0 ? undefined : all[at];
    if (!found || found.state === 'resolved') return;
    // A function patch is computed INSIDE the lock from the row's current metadata, so a counter's read and
    // its increment are one step (B-XSTOCK-BAR-AVAILABILITY R4 C8, Langston: two raises must not both read N).
    // The patch receives the frozen current metadata and must RETURN a delta, never write into its argument.
    const current = (found.metadata ?? {}) as Readonly<Record<string, unknown>>;
    const delta = typeof patch === 'function' ? patch(current) : patch;
    const merged = materialize({ ...found, metadata: { ...current, ...delta } });
    const next = replaceAt(all, at, merged);
    if (durable) await writeAllAlertsDurable(next);
    else writeAllAlertsAtomic(next);
    result = merged;
  });
  return result;
}

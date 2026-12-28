/**
 * T-W20C-SCALAR-LEG (row 107) P1a + Langston condition 3 — what bounds the extract window.
 *
 * (1) ONE BUILD. The window never spans a change of the checked-out commit. Every `dt-deploy` is a `reset: moving to
 *     <sha>` entry in the staging checkout's reflog (`git -C /home/deploy/dawntrader reflog --date=iso`;
 *     `dt-deploy.sh` `git reset --hard "$SHA"`), but not every build change was a `dt-deploy`: the 2026-11-24
 *     B-XSTOCK-BAR-AVAILABILITY bundle deploy moved HEAD with two `checkout:` entries, and nine
 *     `reset: moving to HEAD` entries (2026-10-02 .. 11-04) moved nothing. So a boundary is every entry that moves HEAD
 *     (read from the commit each entry LEAVES HEAD at, the first column) PLUS every reset to a named sha even when it
 *     re-lands the same commit — a `dt-deploy` restarts the app, and the restart gap exists for that cold start
 *     (2026-11-16 03:38Z and 06:07Z both re-landed `8fac86e5e`, 2.5 h apart; 2026-10-15 07:45:59Z and 07:47:24Z both
 *     re-landed `fe37ca6e2`, 85 s apart, a build shorter than any restart gap). `dawntrader-deploy.record` is NOT a
 *     history (`dt-deploy.sh` overwrites it), so the reflog is the source. A divergence can then be told apart as
 *     "the code that wrote the row differs from the replay's code" vs "the record cannot be replayed".
 * (2) THE HOT HORIZON, READ TWICE. The runner reads `HOT_HORIZON_SQL` before and after the extract; the run refuses if
 *     the readings differ or the window fell out of the later reading (the retention sweep drops a daily partition at
 *     02:15 UTC, so the horizon moves). The comparison itself is `decideEraWithWarmup`'s — never re-expressed here.
 */
import { decideEraWithWarmup, parseHorizonRows, type EraDecision } from '../../services/data-archive/hot-horizon';

export interface DeployReset {
  /** The commit the entry left HEAD at: the full target sha where the entry names one that extends the first column, else the first column. */
  sha: string;
  atMs: number;
  line: string;
}

/**
 * The commit an entry's message moves HEAD to, when it names a sha (a `dt-deploy` reset, a checkout to a sha).
 * FLOOR, stated (Langston Step 9 note 3): reflog entries expire, and the oldest entry the reflog still holds is treated
 * as the first build. A window whose START predates that entry while its end does not could sit on a pruned boundary
 * this parser cannot see. The registered window (2026-12-12 .. 12-23) is bounded by a 2026-12-07 reset, far above the
 * oldest entry read on 2026-12-24 (2026-09-02 13:08:42Z).
 */
const TARGET_SHA = /(?:: reset: moving to |: checkout: moving from \S+ to )([0-9a-f]{7,40})$/;
/** A reset to a named sha: the `dt-deploy` form (`git reset --hard "$SHA"`), a restart even when HEAD does not move. */
const DEPLOY_RESET = /: reset: moving to [0-9a-f]{7,40}$/;

/**
 * Parse `git reflog --date=iso` output into the window BOUNDARIES, newest first as git prints them: every entry whose
 * resulting commit (first column) differs from the next older entry's, and every reset to a named sha (a `dt-deploy`,
 * which restarts the app even when it re-lands the same commit). An entry that names no sha and leaves HEAD where it
 * was (the `reset: moving to HEAD` form) is skipped; the oldest entry is the first build. A line that is not
 * `<sha> <ref>@{<iso time>}: <message>`, or whose time cannot be read, REFUSES: an entry we cannot place could be a
 * boundary inside the window.
 */
export function parseDeployResets(reflog: string): DeployReset[] {
  const entries: Array<{ head: string; atMs: number; line: string }> = [];
  for (const raw of reflog.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    const m = line.match(/^([0-9a-f]{7,40}) \S+@\{(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}) ([+-]\d{4})\}: \S/);
    if (!m) throw new Error(`reflog line not in the --date=iso shape, refusing: ${line}`);
    const [, head, dt, tz] = m;
    const iso = `${dt.replace(' ', 'T')}${tz.slice(0, 3)}:${tz.slice(3)}`;
    const atMs = Date.parse(iso);
    if (!Number.isFinite(atMs)) throw new Error(`reflog time unreadable, refusing: ${line}`);
    entries.push({ head, atMs, line });
  }
  // Two first-column entries name one commit when one abbreviation extends the other (git abbreviates column 1).
  const sameCommit = (a: string, b: string) => (a.length <= b.length ? b.startsWith(a) : a.startsWith(b));
  // The target replaces column 1 only when it EXTENDS it (Langston Step 9 note 2): a shorter target never replaces a
  // longer first column.
  const extendsHead = (head: string, target: string) => target.length > head.length && target.startsWith(head);
  const out: DeployReset[] = [];
  entries.forEach((e, i) => {
    const older = entries[i + 1];
    if (older && sameCommit(e.head, older.head) && !DEPLOY_RESET.test(e.line)) return;
    const target = e.line.match(TARGET_SHA)?.[1];
    out.push({ sha: target && extendsHead(e.head, target) ? target : e.head, atMs: e.atMs, line: e.line });
  });
  return out;
}

export type WindowDecision =
  | { ok: true; fromMs: number; toMs: number; buildSha: string; resetLine: string; laterResetLine: string | null }
  | { ok: false; message: string };

/**
 * The window inside one build: lower bound = max(requested start, the last reset at or before the requested END + restart gap); upper
 * bound = min(requested end, the first reset after the lower bound). Refuses when no reset precedes the window (the
 * build that wrote the rows is unknown) or when the bounded window is empty.
 */
export function boundToOneBuild(resets: DeployReset[], requestedFromMs: number, requestedToMs: number, restartGapMs: number): WindowDecision {
  if (!(requestedToMs > requestedFromMs)) return { ok: false, message: 'REFUSED: the requested window is empty.' };
  const sorted = [...resets].sort((a, b) => a.atMs - b.atMs);
  const covering = sorted.filter((r) => r.atMs <= requestedToMs).pop();
  if (!covering) return { ok: false, message: 'REFUSED: no deploy reset at or before the window end — the build that wrote these rows is unknown.' };
  const fromMs = Math.max(requestedFromMs, covering.atMs + restartGapMs);
  const later = sorted.find((r) => r.atMs > covering.atMs) ?? null;
  const toMs = later ? Math.min(requestedToMs, later.atMs) : requestedToMs;
  if (!(toMs > fromMs)) {
    return { ok: false, message: `REFUSED: inside build ${covering.sha} (reset ${new Date(covering.atMs).toISOString()} + ${restartGapMs} ms restart gap) the window is empty.` };
  }
  return { ok: true, fromMs, toMs, buildSha: covering.sha, resetLine: covering.line, laterResetLine: later ? later.line : null };
}

export interface HorizonReading {
  rows: Array<{ constant_name: string; value: unknown }>;
  nowMs: number;
}

export type HorizonGuard =
  | { ok: true; before: EraDecision & { ok: true }; after: EraDecision & { ok: true } }
  | { ok: false; message: string };

/**
 * Condition 3: both readings must be decidable for the window start, the horizon values must be identical, and the
 * window must still be servable under the LATER reading. Uses `decideEraWithWarmup` for both decisions.
 */
export function guardHorizons(before: HorizonReading, after: HorizonReading, windowFromIso: string, warmupMs: number, tables: string[]): HorizonGuard {
  const h1 = parseHorizonRows(before.rows);
  const h2 = parseHorizonRows(after.rows);
  const d1 = decideEraWithWarmup(windowFromIso, warmupMs, tables, h1, before.nowMs);
  if (!d1.ok) return { ok: false, message: `before the extract: ${d1.message}` };
  const same = tables.every((t) => h1.get(t) === h2.get(t)) && h1.size === h2.size;
  if (!same) {
    return { ok: false, message: `REFUSED: the hot horizon changed during the run (before ${JSON.stringify(d1.perTable)}, after ${JSON.stringify(Object.fromEntries(tables.map((t) => [t, h2.get(t) ?? null])))}) — POPULATION MAY BE TRUNCATED.` };
  }
  const d2 = decideEraWithWarmup(windowFromIso, warmupMs, tables, h2, after.nowMs);
  if (!d2.ok) return { ok: false, message: `after the extract: ${d2.message} — POPULATION MAY BE TRUNCATED.` };
  return { ok: true, before: d1, after: d2 };
}

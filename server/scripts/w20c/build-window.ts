/**
 * T-W20C-SCALAR-LEG (row 107) P1a + Langston condition 3 — what bounds the extract window.
 *
 * (1) ONE BUILD. The window never spans a deploy: every `dt-deploy` is a `reset: moving to <sha>` entry in the staging
 *     checkout's reflog (`git -C /home/deploy/dawntrader reflog --date=iso`). `dawntrader-deploy.record` is NOT a
 *     history (`dt-deploy.sh` overwrites it), so the reflog is the source. A divergence can then be told apart as
 *     "the code that wrote the row differs from the replay's code" vs "the record cannot be replayed".
 * (2) THE HOT HORIZON, READ TWICE. The runner reads `HOT_HORIZON_SQL` before and after the extract; the run refuses if
 *     the readings differ or the window fell out of the later reading (the retention sweep drops a daily partition at
 *     02:15 UTC, so the horizon moves). The comparison itself is `decideEraWithWarmup`'s — never re-expressed here.
 */
import { decideEraWithWarmup, parseHorizonRows, type EraDecision } from '../../services/data-archive/hot-horizon';

export interface DeployReset {
  sha: string;
  atMs: number;
  line: string;
}

/**
 * Parse `git reflog --date=iso` output into the deploy resets, newest first as git prints them. A line that names a
 * reset but whose time cannot be read REFUSES (a reset we cannot place could sit inside the window).
 */
export function parseDeployResets(reflog: string): DeployReset[] {
  const out: DeployReset[] = [];
  for (const raw of reflog.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (!/: reset: moving to /.test(line)) continue;
    const m = line.match(/^([0-9a-f]{7,40}) \S+@\{(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}) ([+-]\d{4})\}: reset: moving to ([0-9a-f]{7,40})\b/);
    if (!m) throw new Error(`reflog reset line not in the --date=iso shape, refusing: ${line}`);
    const [, , dt, tz, target] = m;
    const iso = `${dt.replace(' ', 'T')}${tz.slice(0, 3)}:${tz.slice(3)}`;
    const atMs = Date.parse(iso);
    if (!Number.isFinite(atMs)) throw new Error(`reflog reset time unreadable, refusing: ${line}`);
    out.push({ sha: target, atMs, line });
  }
  return out;
}

export type WindowDecision =
  | { ok: true; fromMs: number; toMs: number; buildSha: string; resetLine: string; laterResetLine: string | null }
  | { ok: false; message: string };

/**
 * The window inside one build: lower bound = max(requested start, last reset at or before it + restart gap); upper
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

/**
 * B-EPOCH-PARITY-FENCE (row 99, #900/#901/#910) P2.1-P2.3 — the scoreboard's SQL and the money routes' TS rule must
 * count the SAME trades.
 *
 * WHY THIS EXISTS. The lifetime figure (`getLifetimeScoreboard`, storage.ts, the q CTE) decides which closed trades
 * count in SQL. The balance-curve and analytics routes decide it in TS: they fetch by mode, run `countedTrades` once
 * and then filter with `isInObservationEpoch`. Two expressions of one rule is the drift the both-leg comment in that
 * query records (+$5.76 over 13 trades on the card beside -$4.91 over 6 on the rolling view, 2026-08-24). This fence
 * runs BOTH over one fixture set and asserts the same ids come out, with an epoch and without one.
 *
 * ★ IT RUNS STORAGE'S OWN TEXT, NOT A COPY. The WHERE clause is read out of storage.ts at test time, its three
 * interpolations are replaced (each exactly once, asserted), and the result runs in Postgres against a CTE named
 * `closed_trades` built from VALUES, which shadows the real table: no row is written and the real table is never
 * read. A copy of the clause pasted here would pass forever while storage drifted; reading the file is what makes
 * an edit to the clause an edit to this test's subject.
 *
 * ★ MUTATION PROOF IS IN-TEST. Each SQL leg is removed from the extracted text and each TS leg is removed from a
 * local variant of the rule; every removal must change the id set — so the fixtures discriminate every leg, and a
 * leg lost on either side would break parity. ONE leg is redundant and is pinned as such rather than skipped:
 * `closed_at IS NOT NULL` in SQL, because the epoch floor (`closed_at >= COALESCE(ts, '-infinity')`) is NULL — so
 * false — for a NULL closed_at with or without an epoch. Its TS counterpart (`notClosed`) is NOT redundant:
 * `isInObservationEpoch` returns true for any row when there is no epoch.
 *
 * WHAT THIS DOES NOT COVER, stated:
 *   - `asOf` (the routes' freeze) is replaced with nothing; it is one extra `closed_at <` bound on both sides and is
 *     not an epoch or outcome rule.
 *   - A `NaN` exit price: Postgres orders NaN above every number, so `exit_price > 0` is TRUE for it, while
 *     `num()` maps NaN to 0 and excludes it. The column is numeric(20,8), so NaN is storable. Read 2026-12-07 on
 *     staging through dt-sql: 0 NaN rows of 2,395 closed_trades rows. Not fixtured here; recorded in the change list.
 *   - The fetch side's own WHERE (getClosedTrades) is modelled as its mode predicate only, which is all it applies
 *     with `includeNeverFilled: true` (balance-curve also passes `closedOnly`, which `countedTrades` re-applies).
 *
 * CI provisions Postgres, so an unreachable database there hard-fails; locally the DB legs report SKIPPED.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';
import { db } from '../../db.js';
import { sql } from 'drizzle-orm';
import { countedTrades, isInObservationEpoch } from '../../services/dashboard-metrics.js';
import { BOOKED_CLOSE_REASONS, NON_OUTCOME_CLOSE_REASONS, closeOutcomeClass } from '../../services/trade-close-reason.js';

const TAG = 'B-EPOCH-PARITY-FENCE';
const IS_CI = !!process.env.CI;
let dbReachable = true;

beforeAll(async () => {
  try {
    await db.execute(sql`SELECT 1`);
  } catch (err) {
    if (IS_CI) {
      throw new Error(`[${TAG}] Postgres unreachable in CI — the parity legs would not run. Original: ${err instanceof Error ? err.message : err}`);
    }
    dbReachable = false;
    console.warn(`[${TAG}] Postgres unreachable — DB legs will report as SKIPPED (not passed).`);
  }
});

// ── 1. Extract the scoreboard's WHERE clause from storage.ts ─────────────────────────────────────────────────────

const STORAGE_PATH = join(__dirname, '..', '..', 'storage.ts');

function countOf(hay: string, needle: string): number {
  return hay.split(needle).length - 1;
}

function replaceOnce(text: string, needle: string, replacement: string, what: string): string {
  const n = countOf(text, needle);
  if (n !== 1) throw new Error(`[${TAG}] expected exactly one ${what} in the extracted clause, found ${n}`);
  return text.replace(needle, () => replacement);
}

const PAPER = 'paper';
const quote = (s: string) => `'${s.replace(/'/g, "''")}'`;

/** The q CTE's WHERE clause, comments stripped and interpolations replaced. Throws if the shape moved. */
function extractScoreboardWhere(): string {
  const src = readFileSync(STORAGE_PATH, 'utf8').replace(/\r\n/g, '\n');
  const fnAt = src.indexOf('async getLifetimeScoreboard(');
  if (fnAt < 0) throw new Error(`[${TAG}] getLifetimeScoreboard not found in storage.ts`);
  const body = src.slice(fnAt);
  const qAt = body.indexOf('q AS (');
  const fromAt = body.indexOf('FROM closed_trades', qAt);
  const endAt = body.indexOf('\n      )\n      SELECT\n        (SELECT ts FROM epoch)', fromAt);
  if (qAt < 0 || fromAt < 0 || endAt < 0) throw new Error(`[${TAG}] the q CTE's shape moved (q ${qAt}, FROM ${fromAt}, end ${endAt})`);
  let where = body.slice(fromAt + 'FROM closed_trades'.length, endAt);
  where = where
    .split('\n')
    .map((line) => {
      const c = line.indexOf('--');
      return c >= 0 ? line.slice(0, c) : line;
    })
    .join('\n');
  where = replaceOnce(where, '${closeReasonList(BOOKED_CLOSE_REASONS)}', BOOKED_CLOSE_REASONS.map(quote).join(', '), 'booked-reason interpolation');
  where = replaceOnce(where, '${mode}', quote(PAPER), 'mode interpolation');
  where = replaceOnce(where, '${asOf ? sql`AND closed_at < ${asOf}` : sql``}', '', 'asOf interpolation');
  if (where.includes('${')) throw new Error(`[${TAG}] an interpolation the fence does not model is in the clause: ${where}`);
  return where.replace(/\s+/g, ' ').trim();
}

/** The legs the fence knows. Each must appear exactly once in the extracted clause (P2.3 source pin). */
const SQL_LEGS = {
  closedNotNull: 'closed_at IS NOT NULL',
  bookedReason: `AND close_reason IN (${BOOKED_CLOSE_REASONS.map(quote).join(', ')})`,
  exitPrice: 'AND exit_price > 0',
  mode: `AND mode = ${quote(PAPER)}`,
  closedFloor: "AND closed_at >= COALESCE((SELECT ts FROM epoch), '-infinity'::timestamptz)",
  bothLeg: 'AND ((SELECT ts FROM epoch) IS NULL OR opened_at >= (SELECT ts FROM epoch))',
} as const;

// ── 2. Fixtures ──────────────────────────────────────────────────────────────────────────────────────────────────

const EPOCH = new Date('2026-11-01T00:00:00.000Z');
const at = (days: number) => new Date(EPOCH.getTime() + days * 86_400_000);
const BOOKED = BOOKED_CLOSE_REASONS[0];

interface Fx {
  id: string;
  mode: string;
  openedAt: Date | null;
  closedAt: Date | null;
  closeReason: string | null;
  exitPrice: string | null;
}

const base = (id: string, over: Partial<Fx> = {}): Fx => ({
  id, mode: PAPER, openedAt: at(1), closedAt: at(2), closeReason: BOOKED, exitPrice: '100.5', ...over,
});

const FIXTURES: Fx[] = [
  // every reason in the vocabulary, otherwise valid: booked ones count, non-outcome ones do not
  ...BOOKED_CLOSE_REASONS.map((r) => base(`booked:${r}`, { closeReason: r })),
  ...NON_OUTCOME_CLOSE_REASONS.map((r) => base(`nonoutcome:${r}`, { closeReason: r })),
  base('reason-unknown', { closeReason: 'mystery_reason' }),
  base('reason-null', { closeReason: null }),
  base('reason-blank', { closeReason: '   ' }),
  base('reason-padded', { closeReason: `${BOOKED} ` }),
  base('exit-zero', { exitPrice: '0' }),
  base('exit-null', { exitPrice: null }),
  base('exit-negative', { exitPrice: '-1' }),
  base('other-mode', { mode: 'live' }),
  base('not-closed', { closedAt: null }),
  base('not-closed-opened-before', { openedAt: at(-3), closedAt: null }),
  base('opened-before-closed-after', { openedAt: at(-1) }),
  base('opened-null-closed-after', { openedAt: null }),
  base('both-before', { openedAt: at(-3), closedAt: at(-2) }),
  base('both-at-epoch', { openedAt: EPOCH, closedAt: EPOCH }),
  base('opened-at-closed-1ms-before', { openedAt: new Date(EPOCH.getTime() - 1), closedAt: at(1) }),
  // inconsistent on purpose (closed before opened): the only shape that separates the closed-at leg from the opened-at
  // leg, since any consistent row opened at or after the epoch also closed after it
  base('closed-before-epoch-opened-after', { openedAt: at(1), closedAt: at(-1) }),
];

const ts = (d: Date | null) => (d ? `${quote(d.toISOString())}::timestamptz` : 'NULL::timestamptz');
const txt = (s: string | null) => (s === null ? 'NULL::text' : `${quote(s)}::text`);
const numeric = (s: string | null) => (s === null ? 'NULL::numeric' : `${quote(s)}::numeric`);

function runSql(where: string, epoch: Date | null): Promise<string[]> {
  const values = FIXTURES.map(
    (f) => `(${txt(f.id)}, ${txt(f.mode)}, ${ts(f.openedAt)}, ${ts(f.closedAt)}, ${txt(f.closeReason)}, ${numeric(f.exitPrice)})`,
  ).join(',\n');
  const epochCte = epoch
    ? `SELECT ${ts(epoch)} AS ts`
    : `SELECT NULL::timestamptz AS ts WHERE false`;
  const text = `
    WITH epoch AS (${epochCte}),
    closed_trades AS (
      SELECT * FROM (VALUES ${values}) v(id, mode, opened_at, closed_at, close_reason, exit_price)
    )
    SELECT id FROM closed_trades ${where}
    ORDER BY id`;
  return db.execute(sql.raw(text)).then((res: any) => ((res.rows ?? res) as Array<{ id: string }>).map((r) => r.id));
}

// ── 3. The TS rule, as the routes apply it, and local variants with one leg removed ──────────────────────────────

const tsRule = (epoch: Date | null): string[] =>
  countedTrades(FIXTURES.filter((f) => f.mode === PAPER))
    .counted.filter((t) => isInObservationEpoch(t, epoch))
    .map((t) => t.id)
    .sort();

const valid = (f: Fx) => !!f.closedAt && closeOutcomeClass(f.closeReason) === 'booked' && Number(f.exitPrice) > 0;
const TS_VARIANTS: Record<string, (epoch: Date | null) => string[]> = {
  'mode filter dropped': (e) => FIXTURES.filter((f) => valid(f) && isInObservationEpoch(f, e)).map((f) => f.id).sort(),
  'notClosed leg dropped': (e) => FIXTURES.filter((f) => f.mode === PAPER && closeOutcomeClass(f.closeReason) === 'booked' && Number(f.exitPrice) > 0 && (!e || isInObservationEpoch(f, e))).map((f) => f.id).sort(),
  'outcome leg dropped': (e) => FIXTURES.filter((f) => f.mode === PAPER && !!f.closedAt && Number(f.exitPrice) > 0 && isInObservationEpoch(f, e)).map((f) => f.id).sort(),
  'exit-price leg dropped': (e) => FIXTURES.filter((f) => f.mode === PAPER && !!f.closedAt && closeOutcomeClass(f.closeReason) === 'booked' && isInObservationEpoch(f, e)).map((f) => f.id).sort(),
  'opened-at leg dropped': (e) => FIXTURES.filter((f) => f.mode === PAPER && valid(f) && (!e || (!!f.closedAt && f.closedAt >= e))).map((f) => f.id).sort(),
  'closed-at leg dropped': (e) => FIXTURES.filter((f) => f.mode === PAPER && valid(f) && (!e || (!!f.openedAt && f.openedAt >= e))).map((f) => f.id).sort(),
};

// ── 4. The legs ──────────────────────────────────────────────────────────────────────────────────────────────────

describe(TAG, () => {
  it('P2.3 source pin: the extracted clause is exactly the six known legs, each once', () => {
    const where = extractScoreboardWhere();
    for (const [name, leg] of Object.entries(SQL_LEGS)) {
      expect(countOf(where, leg), `leg ${name}`).toBe(1);
    }
    let rest = where;
    for (const leg of Object.values(SQL_LEGS)) rest = rest.replace(leg, '');
    expect(rest.replace(/\s+/g, ' ').trim(), 'text in the clause the fence does not model').toBe('WHERE');
  });

  it('the TS side is sensitive to every leg it applies (pure)', () => {
    for (const epoch of [EPOCH, null]) {
      const truth = tsRule(epoch);
      expect(truth.length, 'control: the rule admits some rows').toBeGreaterThan(0);
      expect(truth.length, 'control: the rule refuses some rows').toBeLessThan(FIXTURES.length);
    }
    for (const [name, variant] of Object.entries(TS_VARIANTS)) {
      const differs = [EPOCH, null].some((e) => JSON.stringify(variant(e)) !== JSON.stringify(tsRule(e)));
      expect(differs, `removing the TS ${name} must change the counted set`).toBe(true);
    }
  });

  it('P2.1 parity: the scoreboard SQL and the routes\' TS rule count the same trades, with an epoch and without', async (ctx) => {
    if (!dbReachable) return ctx.skip();
    const where = extractScoreboardWhere();
    // Positive control: the harness returns rows at all — an empty result from a broken harness would match an empty TS set.
    const everything = await runSql('', null);
    expect(everything.length, 'control: the VALUES CTE returns every fixture').toBe(FIXTURES.length);
    for (const epoch of [EPOCH, null]) {
      const viaSql = await runSql(where, epoch);
      const viaTs = tsRule(epoch);
      console.log(`[${TAG}] epoch=${epoch ? epoch.toISOString() : 'none'}: ${viaSql.length} via SQL, ${viaTs.length} via TS, of ${FIXTURES.length} fixtures`);
      expect(viaSql).toEqual(viaTs);
    }
    // The epoch must actually bite in this fixture set, or the both-leg rule is untested.
    expect((await runSql(where, EPOCH)).length).toBeLessThan((await runSql(where, null)).length);
  });

  it('P2.2 mutation: removing any SQL leg but the redundant one changes the counted set', async (ctx) => {
    if (!dbReachable) return ctx.skip();
    const where = extractScoreboardWhere();
    const truth = { epoch: await runSql(where, EPOCH), none: await runSql(where, null) };
    for (const [name, leg] of Object.entries(SQL_LEGS)) {
      // `closed_at IS NOT NULL` is the first predicate; removing it leaves the clause starting with AND.
      // Self-asserting: each arm's anchor must occur exactly once in the extracted clause before it is
      // removed, so a MULTIPLE (the arm strips the wrong occurrence) fails here, not silently.
      const anchor = name === 'closedNotNull' ? `WHERE ${leg} AND` : leg;
      expect(countOf(where, anchor), `anchor of ${name} occurs exactly once`).toBe(1);
      const mutated = name === 'closedNotNull'
        ? where.replace(anchor, 'WHERE')
        : where.replace(anchor, '');
      expect(mutated, `mutation of ${name} applied`).not.toBe(where);
      const got = { epoch: await runSql(mutated, EPOCH), none: await runSql(mutated, null) };
      const differs = JSON.stringify(got) !== JSON.stringify(truth);
      if (name === 'closedNotNull') {
        // Pinned redundancy: the floor leg is NULL (false) for a NULL closed_at, epoch or not. If this ever
        // starts to differ, the floor leg changed and this header's reasoning must be re-read.
        expect(differs, 'closed_at IS NOT NULL is redundant with the floor leg').toBe(false);
      } else {
        expect(differs, `removing SQL leg ${name} must change the counted set`).toBe(true);
      }
    }
  });
});

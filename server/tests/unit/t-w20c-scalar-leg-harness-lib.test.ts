/**
 * T-W20C-SCALAR-LEG (row 107) Step 3 — the replay harness's offline pieces: the dt-sql read path, the one-build window,
 * the horizon double read, the reporting floor, the hash leg and the extract SQL. No staging, no database.
 */
import { describe, expect, it } from 'vitest';
import { classifyDtSqlExit, DtSqlClient, DtSqlRefusal, isCleanStatus, parseCsv, type DtSqlTransport } from '../../scripts/w20c/dt-sql-client';
import { boundToOneBuild, guardHorizons, parseDeployResets } from '../../scripts/w20c/build-window';
import { clopperPearsonLower, exactMinimumN, gradeCell, REPORTING_FLOOR } from '../../scripts/w20c/parity-stats';
import { classifyHash, recomputeSettledWindowHash, tallyHashes, type ReplayBar } from '../../scripts/w20c/hash-leg';
import {
  CALL_STATEMENT_BUDGET_S, MAX_MARKERS_PER_SLICE, SAMPLE_HEADER, STATEMENT_CEILING_S, assertNoBackslash, barsSql, cellCountSql, coverageSql, isoLiteral,
  pgDurationMs, sampleSql, sliceOffsets, slicesOf, statementTimeoutSeconds, timeoutStatement,
} from '../../scripts/w20c/extract-sql';
import { buildBarProvenance } from '../../services/data-archive/signal-eval-archiver';

const OK_STATUS = { code: 0, stdout: 'OK — not locked\n', stderr: '' };
/** Eight calls plus one BUSY retry, the r3 budget these client tests were written against. */
const LIM = { maxQueryCalls: 9, busyRetries: 5, busyWaitMs: 30_000 };

function scripted(queryResults: Array<{ code: number; stdout?: string; stderr?: string }>, statusResults?: Array<{ code: number; stdout: string; stderr: string }>) {
  const calls: Array<{ args: string[]; stdin: string | null }> = [];
  let sleeps = 0;
  const t: DtSqlTransport = {
    async run(args, stdin) {
      calls.push({ args, stdin });
      if (args[0] === '--status') return (statusResults && statusResults.length > 0) ? statusResults.shift()! : OK_STATUS;
      const r = queryResults.shift();
      if (!r) throw new Error('unexpected query call');
      return { code: r.code, stdout: r.stdout ?? '', stderr: r.stderr ?? '' };
    },
    async sleep() { sleeps++; },
  };
  return { t, calls, sleeps: () => sleeps };
}

describe('dt-sql exit table (pre-audit §2)', () => {
  it('maps every documented exit, and an unknown one stops', () => {
    expect(classifyDtSqlExit(0).action).toBe('proceed');
    expect(classifyDtSqlExit(1).action).toBe('stop');
    expect(classifyDtSqlExit(2).action).toBe('stop');
    expect(classifyDtSqlExit(3).action).toBe('stop-page');
    expect(classifyDtSqlExit(4).action).toBe('stop-page');
    expect(classifyDtSqlExit(5).action).toBe('retry');
    expect(classifyDtSqlExit(6).action).toBe('stop-page');
    expect(classifyDtSqlExit(9).action).toBe('stop');
  });

  it('a clean status is the good shape only — exit 0 with other text is not clean', () => {
    expect(isCleanStatus(0, 'OK — not locked\n')).toBe(true);
    expect(isCleanStatus(0, 'INTENT left over (the next call will lock ...)')).toBe(false);
    expect(isCleanStatus(4, 'LOCKED {}')).toBe(false);
    expect(isCleanStatus(0, '')).toBe(false);
  });
});

describe('DtSqlClient', () => {
  it('sends the SQL on stdin with --csv (never -f), after a clean status', async () => {
    const s = scripted([{ code: 0, stdout: 'a\n1\n' }]);
    const c = new DtSqlClient(s.t, LIM);
    expect(await c.queryCsv('q', 'select 1 as a')).toBe('a\n1\n');
    expect(s.calls.map((x) => x.args)).toEqual([['--status'], ['--csv']]);
    expect(s.calls[1].stdin).toBe('select 1 as a');
    expect(s.calls.some((x) => x.args.includes('-f'))).toBe(false);
  });

  it('exit 1 discards the output (a partial CSV that parses is never returned)', async () => {
    const s = scripted([{ code: 1, stdout: 'a\n1\n2\n', stderr: 'canceling statement due to statement timeout' }]);
    await expect(new DtSqlClient(s.t, LIM).queryCsv('q', 'select 1')).rejects.toMatchObject({ code: 1, action: 'stop' });
  });

  it('LOCKED and BANNED stop and page; nothing is retried', async () => {
    for (const code of [3, 4, 6]) {
      const s = scripted([{ code }]);
      await expect(new DtSqlClient(s.t, LIM).queryCsv('q', 'select 1')).rejects.toMatchObject({ code, action: 'stop-page' });
      expect(s.calls.filter((x) => x.args[0] === '--csv')).toHaveLength(1);
    }
  });

  it('a status that is not clean stops before any query is sent (the run never unlocks)', async () => {
    const s = scripted([], [{ code: 4, stdout: 'LOCKED {"arm":"credential"}', stderr: '' }]);
    await expect(new DtSqlClient(s.t, LIM).queryCsv('q', 'select 1')).rejects.toMatchObject({ action: 'precheck' });
    expect(s.calls.filter((x) => x.args[0] === '--csv')).toHaveLength(0);
    expect(s.calls.some((x) => x.args.includes('--unlock'))).toBe(false);
  });

  it('BUSY is retried with a wait and a fresh status, then succeeds', async () => {
    const s = scripted([{ code: 5 }, { code: 5 }, { code: 0, stdout: 'a\n1\n' }]);
    const c = new DtSqlClient(s.t, LIM);
    expect(await c.queryCsv('q', 'select 1')).toBe('a\n1\n');
    expect(s.sleeps()).toBe(2);
    expect(c.callsUsed).toBe(3);
  });

  it('BUSY past the retry bound stops', async () => {
    const s = scripted(Array.from({ length: 6 }, () => ({ code: 5 })));
    await expect(new DtSqlClient(s.t, { maxQueryCalls: 20, busyRetries: 5, busyWaitMs: 1 }).queryCsv('q', 'select 1')).rejects.toMatchObject({ code: 5 });
  });

  it('the per-run call budget (eight calls plus one BUSY retry) refuses the tenth call', async () => {
    const s = scripted(Array.from({ length: 10 }, () => ({ code: 0, stdout: 'a\n' })));
    const c = new DtSqlClient(s.t, LIM);
    for (let i = 0; i < 9; i++) await c.queryCsv(`q${i}`, 'select 1');
    await expect(c.queryCsv('q10', 'select 1')).rejects.toMatchObject({ action: 'budget' });
  });

  it('r4: every attempt is timed on the client clock and logged with its wall time; a non-positive budget refuses at construction', async () => {
    let clock = 1_000;
    const s = scripted([{ code: 5 }, { code: 0, stdout: 'a\n1\n' }]);
    const t: DtSqlTransport = { run: async (a, i) => { const r = await s.t.run(a, i); if (a[0] === '--csv') clock += 2_500; return r; }, sleep: s.t.sleep };
    const c = new DtSqlClient(t, LIM, () => clock);
    await c.queryCsv('q', 'select 1');
    expect(c.attempts).toEqual([{ label: 'q', attempt: 1, exit: 5, wallMs: 2_500 }, { label: 'q', attempt: 2, exit: 0, wallMs: 2_500 }]);
    expect(c.lastWallMs).toBe(2_500);
    expect(c.log.filter((l) => l.includes('wall_ms=2500'))).toHaveLength(2);
    expect(c.maxQueryCalls).toBe(9);
    expect(() => new DtSqlClient(t, { ...LIM, maxQueryCalls: 0 })).toThrow(/positive whole number/);
    expect(() => new DtSqlClient(t, { ...LIM, maxQueryCalls: 2.5 })).toThrow(/positive whole number/);
  });

  it('a backslash in the SQL is refused before anything is sent', async () => {
    const s = scripted([]);
    await expect(new DtSqlClient(s.t, LIM).queryCsv('q', "select 'a\\b'")).rejects.toBeInstanceOf(DtSqlRefusal);
    expect(s.calls).toHaveLength(0);
  });
});

describe('parseCsv (psql --csv)', () => {
  it('reads quoted fields, escaped quotes, empty strings and NULLs', () => {
    const rows = parseCsv('a,b,c\n"x,y","he said ""hi""",\n1,"",z\n');
    expect(rows).toEqual([
      { a: 'x,y', b: 'he said "hi"', c: null },
      { a: '1', b: '', c: 'z' },
    ]);
  });

  it('refuses truncated output instead of returning fewer rows', () => {
    expect(() => parseCsv('a,b\n1,"unterminated')).toThrow(/truncated/);
    expect(() => parseCsv('a,b\n1\n')).toThrow(/malformed/);
  });
});

describe('one build (P1a)', () => {
  const reflog = [
    'bf656884c HEAD@{2026-12-07 08:39:17 +0000}: reset: moving to bf656884c1a2',
    'abc123456 HEAD@{2026-12-07 08:39:10 +0000}: pull: Fast-forward',
    'aaaaaaa11 HEAD@{2026-12-01 10:00:00 +0000}: reset: moving to aaaaaaa1111',
  ].join('\n');

  it('every entry that moves HEAD is a build change, newest first, with its time and the full target sha where named', () => {
    const r = parseDeployResets(reflog);
    expect(r.map((x) => x.sha)).toEqual(['bf656884c1a2', 'abc123456', 'aaaaaaa1111']);
    expect(new Date(r[0].atMs).toISOString()).toBe('2026-12-07T08:39:17.000Z');
  });

  it('a line whose time is not in the iso shape refuses, whatever its kind', () => {
    expect(() => parseDeployResets('bf656884c HEAD@{3 days ago}: reset: moving to bf656884c')).toThrow(/refusing/);
    expect(() => parseDeployResets('bf656884c HEAD@{3 days ago}: checkout: moving from a to b')).toThrow(/refusing/);
    expect(() => parseDeployResets('not a reflog line')).toThrow(/refusing/);
  });

  // The staging checkout's reflog as read 2026-12-24 03:01Z (excerpt, verbatim): a `reset: moving to HEAD` that left
  // HEAD where it was, and the 2026-11-24 bundle deploy's two `checkout:` entries that moved it.
  const staging = [
    'e3a96a812 HEAD@{2026-11-24 01:57:46 +0000}: checkout: moving from 88c8840c22a34eb02dc09280f2e4404cd704af91 to e3a96a8126f0280a9568bb1823b9210783f0afe0',
    '88c8840c2 HEAD@{2026-11-24 01:57:44 +0000}: checkout: moving from migration/aws-supabase to 88c8840c22a34eb02dc09280f2e4404cd704af91',
    'e3a96a812 HEAD@{2026-11-24 00:02:41 +0000}: reset: moving to e3a96a8126f0280a9568bb1823b9210783f0afe0',
    'e1becf801 HEAD@{2026-11-04 12:13:01 +0000}: reset: moving to e1becf80122864d59bb675a19a376b9591b3b1c1',
    'd307debe5 HEAD@{2026-11-04 12:12:55 +0000}: reset: moving to HEAD',
    'd307debe5 HEAD@{2026-10-20 23:12:53 +0000}: reset: moving to d307debe58da0a13bd535f6a5eb2edb13bc9368a',
  ].join('\n');

  it('a reset that leaves HEAD where it was is not a build change and does not refuse (the 03:01Z refusal)', () => {
    const r = parseDeployResets(staging);
    expect(r.map((x) => x.sha)).toEqual([
      'e3a96a8126f0280a9568bb1823b9210783f0afe0',
      '88c8840c22a34eb02dc09280f2e4404cd704af91',
      'e3a96a8126f0280a9568bb1823b9210783f0afe0',
      'e1becf80122864d59bb675a19a376b9591b3b1c1',
      'd307debe58da0a13bd535f6a5eb2edb13bc9368a',
    ]);
    expect(r.some((x) => x.line.endsWith('moving to HEAD'))).toBe(false);
  });

  it('a dt-deploy that re-lands the same commit is still a boundary: it restarts the app (2026-11-16, verbatim)', () => {
    const redeploy = [
      '8fac86e5e HEAD@{2026-11-16 06:07:56 +0000}: reset: moving to 8fac86e5e33e34415a1ab21f309d3ffaf7275ac7',
      '8fac86e5e HEAD@{2026-11-16 03:38:34 +0000}: reset: moving to 8fac86e5e33e34415a1ab21f309d3ffaf7275ac7',
      '84eeb168e HEAD@{2026-11-15 11:05:03 +0000}: reset: moving to 84eeb168ef8656fc9dc5d0e757c0a1afc8776b48',
    ].join('\n');
    const r = parseDeployResets(redeploy);
    expect(r.map((x) => new Date(x.atMs).toISOString())).toEqual(['2026-11-16T06:07:56.000Z', '2026-11-16T03:38:34.000Z', '2026-11-15T11:05:03.000Z']);
    const d = boundToOneBuild(r, Date.parse('2026-11-16T05:00:00Z'), Date.parse('2026-11-16T09:00:00Z'), 15 * 60_000);
    expect(d.ok && d.fromMs).toBe(Date.parse('2026-11-16T06:22:56Z'));
  });

  it('an 85-second same-commit re-deploy is two boundaries, and the build between them refuses (2026-10-15, verbatim)', () => {
    const fast = [
      '28c58fb8d HEAD@{2026-10-15 11:31:42 +0000}: reset: moving to 28c58fb8dc537242f7c1b320dd7e4d1f13af1b8a',
      'fe37ca6e2 HEAD@{2026-10-15 07:47:24 +0000}: reset: moving to fe37ca6e266069b939d7a1cf34c0d6e11e613a8a',
      'fe37ca6e2 HEAD@{2026-10-15 07:45:59 +0000}: reset: moving to fe37ca6e266069b939d7a1cf34c0d6e11e613a8a',
      '6dadbb614 HEAD@{2026-10-15 05:31:47 +0000}: reset: moving to 6dadbb6143a8eb58d07bd05cbcf29baf28e09f57',
    ].join('\n');
    const r = parseDeployResets(fast);
    expect(r).toHaveLength(4);
    // A window inside the 85 s segment: shorter than the 15-minute restart gap, so it is empty and refuses.
    const inside = boundToOneBuild(r, Date.parse('2026-10-15T07:46:00Z'), Date.parse('2026-10-15T07:47:00Z'), 15 * 60_000);
    expect(inside.ok).toBe(false);
    // After the second landing the build runs from 07:47:24 + gap.
    const after = boundToOneBuild(r, Date.parse('2026-10-15T07:00:00Z'), Date.parse('2026-10-15T11:00:00Z'), 15 * 60_000);
    expect(after.ok && after.fromMs).toBe(Date.parse('2026-10-15T08:02:24Z'));
  });

  it('a reset target replaces the first column only when it EXTENDS it; a shorter target never does', () => {
    const full = parseDeployResets('fe37ca6e2 HEAD@{2026-10-15 07:47:24 +0000}: reset: moving to fe37ca6e266069b939d7a1cf34c0d6e11e613a8a');
    expect(full[0].sha).toBe('fe37ca6e266069b939d7a1cf34c0d6e11e613a8a');
    const shorter = parseDeployResets('fe37ca6e2669 HEAD@{2026-10-15 07:47:24 +0000}: reset: moving to fe37ca6e2');
    expect(shorter[0].sha).toBe('fe37ca6e2669');
  });

  it('a checkout that moves HEAD cuts the window like a deploy (the 2026-11-24 bundle deploy)', () => {
    const r = parseDeployResets(staging);
    const spanning = boundToOneBuild(r, Date.parse('2026-11-24T01:00:00Z'), Date.parse('2026-11-24T03:00:00Z'), 0);
    expect(spanning.ok).toBe(true);
    if (spanning.ok) {
      expect(spanning.buildSha).toBe('e3a96a8126f0280a9568bb1823b9210783f0afe0');
      expect(spanning.fromMs).toBe(Date.parse('2026-11-24T01:57:46Z'));
    }
    const before = boundToOneBuild(r, Date.parse('2026-11-24T01:00:00Z'), Date.parse('2026-11-24T01:57:00Z'), 0);
    expect(before.ok && before.toMs).toBe(Date.parse('2026-11-24T01:57:00Z'));
    if (before.ok) expect(before.laterResetLine).toContain('checkout: moving from migration/aws-supabase');
  });

  it('bounds the window inside the latest build, after the restart gap', () => {
    const resets = parseDeployResets(reflog);
    const d = boundToOneBuild(resets, Date.parse('2026-12-05T00:00:00Z'), Date.parse('2026-12-20T00:00:00Z'), 15 * 60_000);
    expect(d.ok).toBe(true);
    if (d.ok) {
      expect(d.buildSha).toBe('bf656884c1a2');
      expect(new Date(d.fromMs).toISOString()).toBe('2026-12-07T08:54:17.000Z');
      expect(new Date(d.toMs).toISOString()).toBe('2026-12-20T00:00:00.000Z');
    }
  });

  it('a window that would cross a deploy is cut at it, never stretched', () => {
    const resets = parseDeployResets(reflog);
    const d = boundToOneBuild(resets, Date.parse('2026-12-02T00:00:00Z'), Date.parse('2026-12-06T00:00:00Z'), 0);
    expect(d.ok && d.buildSha).toBe('aaaaaaa1111');
    const crossing = boundToOneBuild(resets, Date.parse('2026-12-02T00:00:00Z'), Date.parse('2026-12-10T00:00:00Z'), 0);
    expect(crossing.ok && crossing.buildSha).toBe('bf656884c1a2');
    if (crossing.ok) expect(crossing.fromMs).toBe(Date.parse('2026-12-07T08:39:17Z'));
  });

  it('refuses when no deploy precedes the window', () => {
    const d = boundToOneBuild(parseDeployResets(reflog), Date.parse('2026-11-01T00:00:00Z'), Date.parse('2026-11-02T00:00:00Z'), 0);
    expect(d.ok).toBe(false);
  });
});

describe('the horizon, read twice (condition 3)', () => {
  const tables = ['signal_eval_archive', 'signal_eval_provenance'];
  const rows15 = [
    { constant_name: 'signal_eval_archive.hot_retention_days', value: 15 },
    { constant_name: 'signal_eval_provenance.hot_retention_days', value: 30 },
  ];
  const now = Date.parse('2026-12-23T12:00:00Z');

  it('passes when both readings agree and the window is inside both', () => {
    const g = guardHorizons({ rows: rows15, nowMs: now }, { rows: rows15, nowMs: now + 600_000 }, '2026-12-15T00:00:00.000Z', 0, tables);
    expect(g.ok).toBe(true);
  });

  it('refuses when the horizon value changed between the readings', () => {
    const rows10 = [{ ...rows15[0], value: 10 }, rows15[1]];
    const g = guardHorizons({ rows: rows15, nowMs: now }, { rows: rows10, nowMs: now }, '2026-12-15T00:00:00.000Z', 0, tables);
    expect(g.ok).toBe(false);
    if (!g.ok) expect(g.message).toMatch(/TRUNCATED/);
  });

  it('refuses when the window fell out of the later reading (the sweep ran)', () => {
    const start = '2026-12-08T12:30:00.000Z';
    const g = guardHorizons({ rows: rows15, nowMs: now }, { rows: rows15, nowMs: now + 3_600_000 }, start, 0, tables);
    expect(g.ok).toBe(false);
  });

  it('refuses an over-horizon window at the first reading', () => {
    const g = guardHorizons({ rows: rows15, nowMs: now }, { rows: rows15, nowMs: now }, '2026-11-01T00:00:00.000Z', 0, tables);
    expect(g.ok).toBe(false);
    if (!g.ok) expect(g.message).toMatch(/^before the extract: REFUSED/);
  });
});

describe('the reporting floor (P8, ruled)', () => {
  it('the published floors are at or above the exact minima (299 / 473 / 628 / 773)', () => {
    expect([0, 1, 2, 3].map((k) => exactMinimumN(k))).toEqual([299, 473, 628, 773]);
    for (const k of [0, 1, 2, 3]) expect(REPORTING_FLOOR[k]).toBeGreaterThanOrEqual(exactMinimumN(k));
  });

  it('the lower bound, not the point estimate, is compared to 99 %', () => {
    expect(clopperPearsonLower(299, 299)).toBeGreaterThanOrEqual(0.99);
    expect(clopperPearsonLower(298, 298)).toBeLessThan(0.99);
    const c = gradeCell(500, 2);
    expect(c.pointParity).toBeCloseTo(0.996, 6);
    expect(c.verdict).toBe('UNDER_FLOOR');
  });

  it('grades a cell at its floor and above it', () => {
    expect(gradeCell(300, 0).verdict).toBe('PASS');
    expect(gradeCell(476, 1).verdict).toBe('PASS');
    expect(gradeCell(250, 4).verdict).toBe('UNDER_FLOOR');
    expect(gradeCell(299, 0).verdict).toBe('UNDER_FLOOR');
    expect(gradeCell(0, 0).verdict).toBe('UNDER_FLOOR');
  });

  it('a cell drawn past the least floor with four or more divergences reads INCONCLUSIVE, never under-floor', () => {
    expect(gradeCell(630, 3).verdict).toBe('UNDER_FLOOR');
    expect(gradeCell(776, 3).verdict).toBe('PASS');
    const c = gradeCell(2000, 30);
    expect(c.verdict).toBe('INCONCLUSIVE');
    expect(c.lowerBound).toBeLessThan(0.99);
    expect(gradeCell(900, 4).verdict).toBe('INCONCLUSIVE');
  });
});

describe('hash leg (OBJ-1)', () => {
  const bars: ReplayBar[] = Array.from({ length: 5 }, (_, i) => ({ open: 10 + i, high: 11 + i, low: 9 + i, close: 10.5 + i, volume: 1000 + i, timestamp: 1_700_000_000_000 + i * 900_000 }));
  const settled = bars.slice(0, 4);
  const forming = bars[4];
  const stored = buildBarProvenance(bars)!.settledWindowHash!;

  it('recomputes exactly what capture stored', () => {
    expect(recomputeSettledWindowHash(settled, forming)).toBe(stored);
    expect(classifyHash(stored, settled, forming)).toBe('hash-match');
  });

  it('a deliberately corrupted bar flips a match to a mismatch (positive control)', () => {
    const corrupted = settled.map((b, i) => (i === 2 ? { ...b, close: b.close + 0.01 } : b));
    expect(classifyHash(stored, corrupted, forming)).toBe('hash-mismatch');
  });

  it('the forming bar is not part of the hash (capture slices it off)', () => {
    expect(classifyHash(stored, settled, { ...forming, close: 999 })).toBe('hash-match');
  });

  it('absent when nothing was captured; the three statuses sum to the denominator', () => {
    expect(classifyHash(null, settled, forming)).toBe('hash-absent');
    expect(classifyHash(stored, settled, null)).toBe('hash-absent');
    const t = tallyHashes(['hash-match', 'hash-mismatch', 'hash-absent', 'hash-match']);
    expect(t).toEqual({ 'hash-match': 2, 'hash-mismatch': 1, 'hash-absent': 1, denominator: 4 });
  });
});

describe('extract SQL (OBJ-0 sampler, P1 bounds, Step 9 r4 one slice per call)', () => {
  const spec = { fromIso: '2026-12-08T00:00:00Z', toIso: '2026-12-20T00:00:00Z', assetClass: 'xstock_spot', strategies: ['vwap_pullback'], perCellTarget: 400 };
  const slices = slicesOf(spec.fromIso, spec.toIso, 24);
  const cells = [
    { sliceFromIso: '2026-12-08T00:00:00Z', arm: 'fired', lane: 'vts', n: 500 },
    { sliceFromIso: '2026-12-09T00:00:00Z', arm: 'fired', lane: 'vts', n: 300 },
    { sliceFromIso: '2026-12-09T00:00:00Z', arm: 'no_fire', lane: 'vts', n: 7 },
  ];
  const LIMIT = 5013;
  const sampleAt = (i: number, over: Partial<typeof spec> & { neuterStride?: boolean; scanWindowMs?: number } = {}) => sampleSql({ ...spec, ...over }, slices, cells, i, LIMIT);
  const sample = (over: Partial<typeof spec> & { neuterStride?: boolean; scanWindowMs?: number } = {}) => sampleAt(0, over);

  it('one dedup rule for both arms, one slice per statement; stride in rank space per (arm × lane) cell; no id-space modulo', () => {
    const sql = sample();
    expect(sql.match(/DISTINCT ON/g)).toHaveLength(1);
    expect(sql).toContain('PARTITION BY arm, lane ORDER BY captured_at, archive_id');
    expect(sql).toContain('(rk - 1) % GREATEST(1, cell_n / 400) = 0');
    expect(sql).not.toMatch(/archive_id\s*%/);
    expect(sql).not.toMatch(/now\(\)/i);
    expect(sql).not.toContain('\\');
  });

  it('r4: slices are cut every N hours from UTC midnight, N a whole number dividing 24, part-slices at the ends, contiguous', () => {
    expect(slicesOf('2026-12-15T06:15:00Z', '2026-12-17T03:00:00Z', 24)).toEqual([
      { fromIso: '2026-12-15T06:15:00Z', toIso: '2026-12-16T00:00:00Z' },
      { fromIso: '2026-12-16T00:00:00Z', toIso: '2026-12-17T00:00:00Z' },
      { fromIso: '2026-12-17T00:00:00Z', toIso: '2026-12-17T03:00:00Z' },
    ]);
    expect(slicesOf('2026-12-15T05:00:00Z', '2026-12-15T13:00:00Z', 6)).toEqual([
      { fromIso: '2026-12-15T05:00:00Z', toIso: '2026-12-15T06:00:00Z' },
      { fromIso: '2026-12-15T06:00:00Z', toIso: '2026-12-15T12:00:00Z' },
      { fromIso: '2026-12-15T12:00:00Z', toIso: '2026-12-15T13:00:00Z' },
    ]);
    expect(slices).toHaveLength(12);
    // The registered window: Dec 12 to Dec 23, end exclusive, is ELEVEN slices (Langston 1585552056176087065).
    expect(slicesOf('2026-12-12T00:00:00Z', '2026-12-23T00:00:00Z', 24)).toHaveLength(11);
    expect(() => slicesOf('2026-12-10T00:00:00Z', '2026-12-10T00:00:00Z', 24)).toThrow(/empty window/);
    for (const h of [0, 5, 7, 25, 1.5]) expect(() => slicesOf(spec.fromIso, spec.toIso, h)).toThrow(/dividing 24/);
  });

  // MUTATION: change the 120 s ceiling, the 150 s call sum or the floor division and this fails.
  it('r4: a statement runs under at most 120 s, and a call\'s statement limits sum to at most 150 s (Infra 1585545056566247519)', () => {
    expect(STATEMENT_CEILING_S).toBe(120);
    expect(CALL_STATEMENT_BUDGET_S).toBe(150);
    expect(statementTimeoutSeconds(1)).toBe(120);
    expect(statementTimeoutSeconds(2)).toBe(75);
    expect(statementTimeoutSeconds(3)).toBe(50);
    for (let n = 1; n <= 10; n++) {
      expect(statementTimeoutSeconds(n)).toBeLessThanOrEqual(120);
      expect(n * statementTimeoutSeconds(n)).toBeLessThanOrEqual(150);
    }
    expect(() => statementTimeoutSeconds(0)).toThrow(/positive whole number/);
    expect(timeoutStatement(120)).toBe("SELECT set_config('statement_timeout', '120s', false) AS statement_timeout;");
  });

  it('r4: a read-back is compared as a duration — PostgreSQL prints 120 s as 2min', () => {
    expect(pgDurationMs('2min')).toBe(120_000);
    expect(pgDurationMs('75s')).toBe(75_000);
    expect(pgDurationMs('120s')).toBe(120_000);
    expect(pgDurationMs('500ms')).toBe(500);
    for (const bad of ['', '2 min', '1.5s', 'abc', null]) expect(() => pgDurationMs(bad)).toThrow(/not a PostgreSQL duration/);
  });

  // MUTATION: put a GROUP BY back in either aggregate and this fails.
  it('r4: each call opens with its own limit and reads one slice; the per-cell aggregates are FILTERed counts, never a GROUP BY (the Dec 18 sort spill)', () => {
    const count = cellCountSql(spec, slices[0]);
    const cov = coverageSql(spec, slices[0]);
    expect(count.startsWith(timeoutStatement(120))).toBe(true);
    expect(sample().startsWith(timeoutStatement(120))).toBe(true);
    expect(cov.startsWith(timeoutStatement(75))).toBe(true);
    expect(count.match(/^WITH /gm)).toHaveLength(1);
    expect(sample().match(/^WITH /gm)).toHaveLength(1);
    expect(cov.match(/^WITH /gm)).toHaveLength(2);
    for (const sql of [count, cov]) expect(sql).not.toMatch(/GROUP BY/);
    expect(count.match(/count\(\*\) FILTER \(WHERE x\.arm = /g)).toHaveLength(MAX_MARKERS_PER_SLICE);
    expect(cov.match(/count\(\*\) FILTER \(WHERE x\.arm = /g)).toHaveLength(2 * MAX_MARKERS_PER_SLICE);
    // A cell with no rows is dropped, as a GROUP BY would never emit it; the slice always reports its total row.
    expect(count).toContain('WHERE v.n > 0');
    expect(cov).toContain('WHERE v.base_n > 0');
    expect(count).toContain("'*', '*', COALESCE(sum(n), 0)");
    expect(cov).toContain("'*', '*', COALESCE(sum(base_n), 0), COALESCE(sum(covered_n), 0)");
    expect(count).toContain("JOIN signal_eval_archive b ON b.id = p.archive_id AND b.captured_at = p.captured_at\n     AND b.captured_at >= '2026-12-08T00:00:00Z'::timestamptz AND b.captured_at < '2026-12-09T00:00:00Z'::timestamptz");
  });

  // MUTATION: drop the EXISTS from matched_n (count every key) and this fails.
  it('r4: the orphan anti-count reports total, matched and orphan from one CTE, with the same archive predicate on both sides', () => {
    const cov = coverageSql(spec, slices[3]);
    const anti = cov.slice(cov.indexOf('WITH latest AS ('));
    expect(anti).toContain('count(*) AS key_n');
    const exists = anti.match(/count\(\*\) FILTER \(WHERE (NOT )?EXISTS \(([\s\S]*?)\)\) AS (matched_n|latest_orphan_n)/g)!;
    expect(exists).toHaveLength(2);
    const body = (x: string) => x.slice(x.indexOf('SELECT 1'), x.lastIndexOf('))'));
    expect(body(exists[0])).toBe(body(exists[1]));
    expect(exists[0]).toMatch(/WHERE EXISTS[\s\S]*AS matched_n$/);
    expect(exists[1]).toMatch(/WHERE NOT EXISTS[\s\S]*AS latest_orphan_n$/);
    expect(body(exists[0])).toContain("b.captured_at >= '2026-12-11T00:00:00Z'::timestamptz AND b.captured_at < '2026-12-12T00:00:00Z'::timestamptz");
    // "Latest" is stated: captured_at, then archive_id, both descending (the provenance key, so no tie is arbitrary).
    expect(anti).toContain("ORDER BY p.symbol, p.strategy, date_trunc('minute', p.captured_at), p.captured_at DESC, p.archive_id DESC");
  });

  // dt-sql's READONLY_SWITCH is deliberately NOT mirrored into the reader (Langston 1585556335594962995); this checks only
  // that our own templates stay clear of it, so a run does not spend a call on its exit 2.
  it('r4: no generated statement carries a backslash, and the templates stay clear of dt-sql\'s read-only accident guard', () => {
    for (const sql of [cellCountSql(spec, slices[0]), coverageSql(spec, slices[0]), sample(), sampleAt(2)]) {
      expect(sql).not.toMatch(/read_only|read\s+write/i);
      expect(() => assertNoBackslash(sql)).not.toThrow();
    }
    expect(() => assertNoBackslash("select 'a\\b'")).toThrow(/backslash/);
    expect(assertNoBackslash("select current_setting('default_transaction_read_only')")).toContain('current_setting');
  });

  // MUTATION: drop `o.off + ` (rank within the slice only) and this fails.
  it('r3: a row\'s whole-window rank is its cell\'s offset from earlier slices plus its rank in the slice; the cell size is the whole window\'s', () => {
    expect(sampleAt(0)).toContain('o.off + r.rk_local AS rk');
    expect(sampleAt(0)).toContain("VALUES ('fired', 'vts', 0, 800)");
    expect(sampleAt(1)).toContain("VALUES ('fired', 'vts', 500, 800), ('no_fire', 'vts', 0, 7)");
    expect(sliceOffsets(slices, cells)).toEqual([
      { ...cells[0], off: 0, cellN: 800 }, { ...cells[1], off: 500, cellN: 800 }, { ...cells[2], off: 0, cellN: 7 },
    ]);
    // A slice the count gave no cells still reads its rows, all of them unreported (one each comes back, and refuses).
    expect(sampleAt(2)).toContain('VALUES (NULL::text, NULL::text, NULL::bigint, NULL::bigint)');
    expect(sampleAt(2)).toContain('WHERE (unreported AND rk_local = 1)');
    expect(() => sliceOffsets(slices, [{ sliceFromIso: '2026-12-08T00:00:00Z', arm: "x'); drop", lane: 'vts', n: 1 }])).toThrow(/not an arm\/lane/);
    expect(() => sliceOffsets(slices, [{ sliceFromIso: '2026-12-25T00:00:00Z', arm: 'fired', lane: 'vts', n: 1 }])).toThrow(/not a slice/);
    expect(() => sampleSql(spec, slices, cells, 12, LIMIT)).toThrow(/no slice 12/);
    expect(() => sampleSql(spec, slices, cells, 0, 0)).toThrow(/rowLimit/);
  });

  // MUTATION: mark from `kept` instead of `placed` (a vacuous slice loses its marker) and this fails.
  it('r4: every cell present in the slice\'s dedup returns one marker row, kept rows or not; the result is bounded by its LIMIT', () => {
    const sql = sampleAt(1);
    expect(sql).toContain('marks AS (\n  SELECT DISTINCT arm, lane, slice_n, cell_n FROM placed\n)');
    expect(sql).toContain("UNION ALL\nSELECT 'cell', '2026-12-09T00:00:00Z'::text, m.slice_n, m.arm, m.lane, m.cell_n,");
    expect(sql).toContain('FROM marks m');
    expect(sql.trimEnd().endsWith(`LIMIT ${LIMIT};`)).toBe(true);
    const marker = sql.slice(sql.indexOf("SELECT 'cell'"), sql.indexOf('\n  FROM marks m'));
    expect(marker.split(',').length).toBe(SAMPLE_HEADER.length);
    expect(marker.match(/NULL AS (\w+)/g)!.map((x) => x.slice(8))).toEqual(SAMPLE_HEADER.slice(SAMPLE_HEADER.indexOf('rk')));
  });

  it('r3: the sample header the reader expects is the SELECT list, in order', () => {
    const sql = sample();
    const first = sql.slice(sql.indexOf("SELECT 'row' AS row_kind"), sql.indexOf('\n  FROM kept k'));
    const list = first.replace(/^SELECT /, '').replace(/\s+/g, ' ');
    const items: string[] = [];
    let depth = 0; let cur = '';
    for (const ch of list) { if (ch === '(') depth++; if (ch === ')') depth--; if (ch === ',' && depth === 0) { items.push(cur.trim()); cur = ''; } else cur += ch; }
    items.push(cur.trim());
    const names = items.map((it) => { const m = it.match(/ AS (\w+)$/); return m ? m[1] : it.split('.').pop()!; });
    expect(names).toEqual([...SAMPLE_HEADER]);
  });

  it('P6: each sampled row joins the newest scan row for its (symbol, class) inside the MCE cache window ending at the decision', () => {
    const sql = sample();
    expect(sql).toMatch(/LEFT JOIN LATERAL \(/);
    expect(sql).toContain('ps.symbol = p.symbol AND ps.asset_class = p.asset_class');
    expect(sql).toContain('ps.captured_at <= p.captured_at');
    expect(sql).toContain("ps.captured_at > p.captured_at - interval '60 seconds'");
    expect(sql).toMatch(/ORDER BY ps\.captured_at DESC, ps\.id DESC\s+LIMIT 1/);
    expect(sql).toContain("b.features->>'sourcePool' AS source_pool");
    expect(sample({ scanWindowMs: 120_000 })).toContain("interval '120 seconds'");
    expect(() => sample({ scanWindowMs: 1500 })).toThrow(/whole number of seconds/);
    expect(() => sample({ scanWindowMs: 0 })).toThrow();
  });

  it('the stride mutation (neuter to true) is one switch', () => {
    const neutered = sample({ neuterStride: true });
    expect(neutered).toContain('(NOT unreported AND true)');
    expect(neutered).not.toContain('cell_n / 400) = 0');
  });

  it('bounds are absolute, strictly validated timestamps', () => {
    expect(isoLiteral('2026-12-08T00:00:00Z')).toBe("'2026-12-08T00:00:00Z'::timestamptz");
    expect(() => isoLiteral("2026-12-08'; drop table x; --")).toThrow();
    expect(() => isoLiteral('2026-12-08')).toThrow();
    expect(() => sample({ strategies: ["vwap'pullback"] })).toThrow();
  });

  it('the count shares the sample\'s dedup and slice bounds; coverage is the base-driven left join', () => {
    const count = cellCountSql(spec, slices[0]);
    const s0 = sample();
    const dedupOf = (x: string) => x.slice(x.indexOf('dedup AS ('), x.indexOf('\n)', x.indexOf('dedup AS (')));
    expect(dedupOf(count)).toBe(dedupOf(s0));
    // Step 9 (run 2): the date bound is on the archive side too, so partition pruning applies.
    expect(dedupOf(count)).toContain("b.captured_at >= '2026-12-08T00:00:00Z'::timestamptz");
    expect(dedupOf(count)).toContain("b.captured_at < '2026-12-09T00:00:00Z'::timestamptz");
    expect(dedupOf(count)).toContain("p.captured_at < '2026-12-09T00:00:00Z'::timestamptz");
    expect(coverageSql(spec, slices[0])).toMatch(/FROM signal_eval_archive b\s+LEFT JOIN signal_eval_provenance p ON p\.archive_id = b\.id AND p\.captured_at = b\.captured_at\s+AND p\.captured_at >= /);
  });

  it('bars come only from a known stored history; other classes refuse', () => {
    expect(barsSql('xstock_spot', ['AAPLx'], '2026-12-05T00:00:00Z', '2026-12-20T00:00:00Z', 240)).toContain('xstock_spot_ohlc_15m_snapshot');
    expect(barsSql('xstock_spot', ['AAPLx'], '2026-12-05T00:00:00Z', '2026-12-20T00:00:00Z', 240)).toMatch(/read_observed_ms, aggregate_revision_id, eligibility_state/);
    expect(() => barsSql('crypto_spot', ['BTC/USD'], '2026-12-05T00:00:00Z', '2026-12-20T00:00:00Z', 240)).toThrow(/cannot be replayed/);
  });

  it('the bar read is bounded by COUNT before the window and by time inside it (row 107 warm-up fix)', () => {
    const q = barsSql('xstock_spot', ['AAPLx', 'MSFTx'], '2026-12-05T00:00:00Z', '2026-12-20T00:00:00Z', 240);
    // Pre-window leg: per symbol, newest first, strictly before the window start, stopped at the count.
    expect(q).toMatch(/FROM \(VALUES \('AAPLx'\), \('MSFTx'\)\) AS s\(symbol\)\s+CROSS JOIN LATERAL \(/);
    expect(q).toMatch(/WHERE t\.symbol = s\.symbol\s+AND t\.bucket_ts < '2026-12-05T00:00:00Z'::timestamptz\s+ORDER BY t\.bucket_ts DESC\s+LIMIT 240\) AS pre/);
    // Window leg: every bar in [from, to); no wall-clock warm-up start anywhere.
    expect(q).toMatch(/UNION ALL\s+SELECT [^;]+ FROM xstock_spot_ohlc_15m_snapshot\s+WHERE symbol IN \('AAPLx', 'MSFTx'\)\s+AND bucket_ts >= '2026-12-05T00:00:00Z'::timestamptz\s+AND bucket_ts < '2026-12-20T00:00:00Z'::timestamptz/);
    expect(q.match(/::timestamptz/g)).toHaveLength(3);
    expect(q).toMatch(/\) AS b\s+ORDER BY symbol, bucket_ts;/);
    expect(barsSql('xstock_spot', ['AAPLx'], '2026-12-05T00:00:00Z', '2026-12-20T00:00:00Z', 0)).toContain('LIMIT 0');
    expect(() => barsSql('xstock_spot', ['AAPLx'], '2026-12-05T00:00:00Z', '2026-12-20T00:00:00Z', -1)).toThrow(/whole number/);
    expect(() => barsSql('xstock_spot', ['AAPLx'], '2026-12-05T00:00:00Z', '2026-12-20T00:00:00Z', 2.5)).toThrow(/whole number/);
    expect(() => barsSql('xstock_spot', ["A'x"], '2026-12-05T00:00:00Z', '2026-12-20T00:00:00Z', 240)).toThrow(/plain form/);
    expect(() => barsSql('xstock_spot', ['AAPLx', 'MSFTx', 'AAPLx'], '2026-12-05T00:00:00Z', '2026-12-20T00:00:00Z', 240)).toThrow(/duplicate symbol\(s\) "AAPLx"/);
  });
});

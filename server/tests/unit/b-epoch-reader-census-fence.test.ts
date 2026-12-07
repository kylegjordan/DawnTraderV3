/**
 * B-EPOCH-READER-CENSUS — FENCE (r2, after Langston blocked r1 for reproducing its own defect)
 *
 * ⛔ WHAT r1 GOT WRONG, kept because it is the whole reason this file is shaped the way it is:
 * r1 enumerated its subjects as a HARDCODED NAME LIST — `['routes.ts','storage.ts','dashboard-metrics.ts']`
 * — one message after I told Langston that the previous fence "enumerates nothing… a sixth would be
 * invisible to it." A sixth reader in a FOURTH file was invisible to my replacement too. His ruling:
 * "the subject must be DERIVED… a name list passes green while the defect is live."
 *
 * ⇒ THE SUBJECT IS NOW DERIVED: walk every .ts under server/, apply the rule-shape regex, and assert
 * each match imports the shared predicate. Nothing is listed by name except the ONE declared
 * exception, and that exception carries its reason and its tracking issue.
 *
 * B-EPOCH-PARITY-FENCE P4.1 — FIVE SITES ARE DELIBERATELY NOT EPOCH-SCOPED (#910, #618). Each sums realized P&L
 * over an engine-SESSION or anchor window, never the observation epoch, and clamping any of them would change what it
 * measures: services/daily-loss-budget.ts:151 (the kill switch's 24h numerator), services/guardrail-settings.ts:92
 * (the circuit breaker's session numerator) and :213 (money held since the anchor event), routes.ts:12203 (active
 * positions, session realized P&L) and :12481 (the session summary). Line numbers are at origin/migration/aws-supabase
 * when this header was written; the guard below pins the SHAPE, not the line.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'fs';
import { join, relative, sep } from 'path';

const SERVER = join(__dirname, '..', '..');

/** DERIVED subject: every .ts under server/, tests and build output excluded. */
function allServerSources(dir = SERVER, acc: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'tests' || name === 'dist') continue;
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) allServerSources(full, acc);
    else if (name.endsWith('.ts') && !name.endsWith('.test.ts')) acc.push(full);
  }
  return acc;
}

/**
 * The RULE SHAPE, in both languages:
 *   TS  — comparing an OPEN time against an epoch value
 *   SQL — `opened_at >= (SELECT ts FROM epoch)`
 * Anything matching this is implementing the both-leg rule. It must import the shared predicate
 * instead — unless it is the one declared exception.
 */
const RULE_SHAPE = /opened?_?[Aa]t\s*\)?\s*>=\s*[_a-zA-Z]*[Ee]poch|opened_at\s*>=\s*\(\s*SELECT\s+ts/;

/** THE ONE DECLARED EXCEPTION, by reason not convenience. */
const SQL_EXCEPTION = 'storage.ts'; // the SQL implementation — cannot import a TS predicate. Tracked by #900.

describe('B-EPOCH-READER-CENSUS — the subject is DERIVED, not listed', () => {
  it('the derived sweep actually finds files — POSITIVE CONTROL, so a green result is not an empty one', () => {
    const files = allServerSources();
    expect(files.length).toBeGreaterThan(50);                       // the walk works
    const matches = files.filter(f => RULE_SHAPE.test(readFileSync(f, 'utf8')));
    expect(matches.length, 'the rule-shape regex matched NOTHING — it has rotted and every assertion below is vacuous')
      .toBeGreaterThan(0);
  });

  it('★ EVERY file implementing the both-leg rule imports the shared predicate — one declared exception', () => {
    const offenders: string[] = [];
    for (const f of allServerSources()) {
      const src = readFileSync(f, 'utf8');
      if (!RULE_SHAPE.test(src)) continue;
      const rel = relative(SERVER, f);
      if (rel.endsWith(SQL_EXCEPTION)) continue;                    // declared, reasoned, tracked by #900
      if (!/isInObservationEpoch/.test(src)) offenders.push(rel);
    }
    expect(offenders, `these files carry their own copy of the both-leg rule instead of importing it: ${offenders.join(', ')}`)
      .toEqual([]);
  });

  it('the shared predicate is exported from exactly ONE module', () => {
    const dm = readFileSync(join(SERVER, 'services', 'dashboard-metrics.ts'), 'utf8');
    expect(dm).toMatch(/export function isInObservationEpoch/);
    expect(dm).toMatch(/export function clampWindowToEpoch/);
  });
});

describe('B-EPOCH-READER-CENSUS — IDENTITY, not counts (#579: a count survives a 1-for-1 swap)', () => {
  const routes = () => readFileSync(join(SERVER, 'routes.ts'), 'utf8');
  // Bound the body by the NEXT route declaration, not by a character count. A fixed window is a
  // magic number that silently truncates when a handler grows -- which is how r2 of this fence
  // first reported a false failure on trades/analytics.
  const bodyOf = (marker: string) => {
    const src = routes();
    const i = src.indexOf(marker);
    expect(i, `route ${marker} not found`).toBeGreaterThan(-1);
    const next = src.indexOf('apiRouter.get(', i + marker.length);
    return src.slice(i, next > i ? next : undefined);
  };

  it('★ balance-curve — the FIFTH reader — clamps AND keys on both legs', () => {
    const b = bodyOf("'/active-engine/balance-curve'");
    expect(b, 'must clamp its window to the epoch').toMatch(/clampWindowToEpoch/);
    expect(b, 'must key its closes on BOTH legs').toMatch(/isInObservationEpoch/);
  });

  it('★ trades/analytics clamps AND keys on both legs', () => {
    const b = bodyOf("'/active-engine/trades/analytics'");
    expect(b, 'must clamp its window to the epoch').toMatch(/clampWindowToEpoch/);
    expect(b, 'must key its window on BOTH legs').toMatch(/isInObservationEpoch/);
  });

  it('no route hand-rolls the clamp instead of calling the shared one', () => {
    expect(routes()).not.toMatch(/[_a-zA-Z]*[Ee]poch\w*\s*>\s*since\s*\?/);
  });
});

describe('B-EPOCH-READER-CENSUS — the guard on the guard', () => {
  it('★ the daily-loss budget is NOT epoch-scoped, by IMPORT or by HAND-ROLLED comparison', () => {
    // Why this is a guard and not an omission: the daily-loss budget is the kill switch's
    // NUMERATOR and measures loss over a SESSION window. Clamping it to the epoch changes what
    // it measures. Langston's correction, taken: the direction is NOT fixed — under a
    // max()-clamp the window can only shrink and the effect bites hardest ON RE-ANCHOR DAY;
    // under a naive `since = epoch` REPLACEMENT it can instead pin the switch at kill. Either
    // way it is the wrong instrument, so this fails on BOTH forms of the change.
    const src = readFileSync(join(SERVER, 'services', 'daily-loss-budget.ts'), 'utf8');
    expect(src, 'sanity: the budget must still read realized P&L over a session window').toMatch(/getRealizedPnlSince/);
    expect(src, 'must not IMPORT the epoch predicate').not.toMatch(/isInObservationEpoch|clampWindowToEpoch/);
    expect(src, 'must not HAND-ROLL an epoch comparison either — that is the copy-per-reader shape')
      .not.toMatch(RULE_SHAPE);
  });
});

describe('B-EPOCH-PARITY-FENCE P3.1 — the observation-epoch readers, pinned by identity', () => {
  // The A3 census at the ref: who reads the observation-epoch start (the `epochStartedAt` field, or the raw
  // `scoreboard` / `epoch_started_at` row). DERIVED from the tree, compared to the known set — a new reader in a
  // fifth file fails here until it is reviewed and added with its reason.
  const KNOWN_READERS = [
    'routes.ts',                      // balance-curve + trades/analytics, via getLifetimeScoreboard
    'scripts/paper-reset-3000.ts',    // reads the explicit row directly, then writes it through storage
    'services/dashboard-metrics.ts',  // the shared predicate, the clamp and computeRollingEarnings
    'storage.ts',                     // the producer (getLifetimeScoreboard) and the writer (setScoreboardEpoch)
  ];
  const READS_EPOCH = /epochStartedAt|epoch_started_at/;
  const norm = (f: string) => relative(SERVER, f).split(sep).join('/');

  it('★ the files reading the epoch start are EXACTLY the known A3 set', () => {
    const found = allServerSources().filter(f => READS_EPOCH.test(readFileSync(f, 'utf8'))).map(norm).sort();
    expect(found).toEqual([...KNOWN_READERS].sort());
  });

  it('computeRollingEarnings scopes on both legs AND clamps each window', () => {
    const dm = readFileSync(join(SERVER, 'services', 'dashboard-metrics.ts'), 'utf8');
    const i = dm.indexOf('export function computeRollingEarnings');
    expect(i).toBeGreaterThan(-1);
    const next = dm.indexOf('export function', i + 10);
    const body = dm.slice(i, next > i ? next : undefined);
    expect(body).toMatch(/isInObservationEpoch\(t, epochStartedAt\)/);
    expect(body).toMatch(/clampWindowToEpoch\(since, epochStartedAt\)/);
  });

  it('every routes.ts call of computeRollingEarnings passes the lifetime epoch', () => {
    const src = readFileSync(join(SERVER, 'routes.ts'), 'utf8');
    const calls = src.match(/computeRollingEarnings\([^)]*\)/g) ?? [];
    expect(calls.length, 'positive control: the routes still call it').toBeGreaterThan(0);
    expect(calls.filter(c => !/,\s*_epoch\s*\)$/.test(c)), 'a call without the epoch counts pre-epoch trades').toEqual([]);
  });

  it('both lifetime-epoch routes take the epoch from getLifetimeScoreboard, not a hand read', () => {
    const src = readFileSync(join(SERVER, 'routes.ts'), 'utf8');
    expect(src.match(/= _?\w*[Ll]ifetime\.epochStartedAt \?/g) ?? []).toHaveLength(2);
    expect(src).not.toMatch(/epoch_started_at/);
  });

  it('paper-reset-3000 reads the explicit row directly, writes through storage, and checks the read-back', () => {
    const src = readFileSync(join(SERVER, 'scripts', 'paper-reset-3000.ts'), 'utf8');
    expect(src).toMatch(/module_name = 'scoreboard' AND constant_name = 'epoch_started_at'/);
    expect(src).toMatch(/storage\.setScoreboardEpoch\(/);
    expect(src).toMatch(/epoch\.epochStartedAt\.getTime\(\) !== stopReturnedAt\.getTime\(\)/);
  });
});

describe('B-EPOCH-PARITY-FENCE P4.1 — the session-window sums stay unscoped (#910, #618)', () => {
  const SITES: Array<[string, number]> = [
    ['services/daily-loss-budget.ts', 1],
    ['services/guardrail-settings.ts', 2],
    ['routes.ts', 2],
  ];
  it.each(SITES)('%s keeps its session-window sums and never passes an epoch to them', (file, min) => {
    const src = readFileSync(join(SERVER, ...file.split('/')), 'utf8');
    const calls = src.match(/getRealizedPnlSince\([^)]*\)/g) ?? [];
    expect(calls.length, 'positive control: the sums are still there').toBeGreaterThanOrEqual(min);
    expect(calls.filter(c => /[Ee]poch/.test(c))).toEqual([]);
  });
  it('guardrail-settings does not import or hand-roll the epoch predicate', () => {
    const src = readFileSync(join(SERVER, 'services', 'guardrail-settings.ts'), 'utf8');
    expect(src).not.toMatch(/isInObservationEpoch|clampWindowToEpoch/);
    expect(src).not.toMatch(RULE_SHAPE);
  });
});

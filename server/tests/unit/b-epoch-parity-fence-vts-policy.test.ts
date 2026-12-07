/**
 * B-EPOCH-PARITY-FENCE P6.8 — the VTS stamp policy is required at every write, its literal source lists equal
 * LearningSource, and a bad stamp on rehydrate is refused rather than defaulted.
 *
 * (a) Source fence: every non-test call of `insertOpenTrade(` under server/ passes a `{ resolve: … }` or
 *     `{ carry: … }` policy as its second argument. The subject is DERIVED by walking the tree; the positive control
 *     is the known count of five call sites (four in vts-runner, the bootstrap in vts-trade-persistence).
 *     The type already makes the argument required; this fence catches an `as any` cast or an object built
 *     elsewhere and passed by name, which tsc would accept.
 * (b) The two literal copies of the source list — `VTS_STAMP_SOURCES` and `requireStampSource` — equal the
 *     `LearningSource` type. A source added to the type and not here would be refused at write and at read.
 * (c) rehydrateOpenTrades throws on a null, fractional or negative `calibration_epoch` or a source outside the
 *     three; a good row (including epoch 0, the unstamped pre-deploy row) passes. A carried policy outside the same
 *     bounds throws before any database write.
 *
 * REACH, STATED: (a) reads call text, so a call through an alias (`const f = insertOpenTrade; f(x, p)`) is
 * invisible; the count control fails if a call disappears, not if an alias appears. (b) parses literals and a type
 * alias with regexes; a source list built at run time would not be seen.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'fs';
import { join, relative, sep } from 'path';

const dbReturn: any[] = [];
const mockExecute = vi.fn(async (_q?: unknown) => (dbReturn.length ? dbReturn.shift() : { rows: [] }));
vi.mock('../../db.js', () => ({ db: { execute: (q: unknown) => mockExecute(q) } }));

import { insertOpenTrade, rehydrateOpenTrades, type OpenVirtualTradeRecord } from '../../services/vts-trade-persistence.js';

const SERVER = join(__dirname, '..', '..');
const norm = (f: string) => relative(SERVER, f).split(sep).join('/');

function allServerSources(dir = SERVER, acc: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'tests' || name === 'dist') continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) allServerSources(full, acc);
    else if (name.endsWith('.ts') && !name.endsWith('.test.ts')) acc.push(full);
  }
  return acc;
}

/** The argument text of a call starting at the `(` index, balanced over (), {} and []. */
function argText(src: string, open: number): string {
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    const c = src[i];
    if (c === '(' || c === '{' || c === '[') depth++;
    else if (c === ')' || c === '}' || c === ']') {
      depth--;
      if (depth === 0) return src.slice(open + 1, i);
    }
  }
  throw new Error('unbalanced call');
}

/** Every call of insertOpenTrade( (the declaration excluded), with its argument text. */
function insertCalls(): Array<{ file: string; args: string }> {
  const out: Array<{ file: string; args: string }> = [];
  for (const f of allServerSources()) {
    const src = readFileSync(f, 'utf8');
    for (const m of src.matchAll(/(\bfunction\s+)?\binsertOpenTrade\s*\(/g)) {
      if (m[1]) continue; // the declaration
      out.push({ file: norm(f), args: argText(src, m.index! + m[0].length - 1) });
    }
  }
  return out;
}

const HAS_POLICY = /,\s*\{\s*(resolve|carry)\s*:/;

const learningSources = () => {
  const src = readFileSync(join(SERVER, 'core', 'metrics', 'outcome-feedback-store.ts'), 'utf8');
  const m = src.match(/export type LearningSource\s*=\s*([^;]+);/);
  expect(m, 'LearningSource declaration not found').not.toBeNull();
  return [...m![1].matchAll(/'([a-z_]+)'/g)].map((x) => x[1]).sort();
};
const persistenceSrc = () => readFileSync(join(SERVER, 'services', 'vts-trade-persistence.ts'), 'utf8');

describe('B-EPOCH-PARITY-FENCE P6.8(a) — every insertOpenTrade call names its stamp policy', () => {
  it('positive control: the walk finds the five known call sites', () => {
    const calls = insertCalls();
    expect(calls.map((c) => c.file).sort()).toEqual([
      'services/vts-runner.ts', 'services/vts-runner.ts', 'services/vts-runner.ts', 'services/vts-runner.ts',
      'services/vts-trade-persistence.ts',
    ]);
  });

  it('the predicate, on known text', () => {
    expect(HAS_POLICY.test("openTrade as any, { resolve: 'vts' }")).toBe(true);
    expect(HAS_POLICY.test('corrected, {\n        carry: { epoch: 0, source: "vts" },\n      }')).toBe(true);
    expect(HAS_POLICY.test('openTrade as any, policy')).toBe(false);
    expect(HAS_POLICY.test('openTrade as any')).toBe(false);
  });

  it('★ no call passes a policy the fence cannot see', () => {
    const offenders = insertCalls().filter((c) => !HAS_POLICY.test(c.args)).map((c) => `${c.file}: ${c.args}`);
    expect(offenders).toEqual([]);
  });
});

describe('B-EPOCH-PARITY-FENCE P6.8(b) — the literal source lists equal LearningSource', () => {
  it('positive control: LearningSource parses to three sources', () => {
    expect(learningSources()).toHaveLength(3);
  });

  it('VTS_STAMP_SOURCES equals LearningSource', () => {
    const m = persistenceSrc().match(/const VTS_STAMP_SOURCES[^=]*=\s*new Set<LearningSource>\(\[([^\]]*)\]\)/);
    expect(m, 'VTS_STAMP_SOURCES not found').not.toBeNull();
    expect([...m![1].matchAll(/'([a-z_]+)'/g)].map((x) => x[1]).sort()).toEqual(learningSources());
  });

  it('requireStampSource accepts exactly LearningSource', () => {
    const src = persistenceSrc();
    const i = src.indexOf('function requireStampSource(');
    expect(i).toBeGreaterThan(-1);
    const body = src.slice(i, src.indexOf('\n}', i));
    expect([...body.matchAll(/v !== '([a-z_]+)'/g)].map((x) => x[1]).sort()).toEqual(learningSources());
  });
});

describe('B-EPOCH-PARITY-FENCE P6.8(c) — a bad stamp is refused, never defaulted', () => {
  const row = (over: Record<string, unknown>) => ({
    id: 'r1', symbol: 'BTC/USD', asset_class: 'crypto_spot', entry_price: '100', stop_loss: '95', take_profit: '110',
    position_size: '1', dollar_value: '100', quantity: '1', regime: 'TREND_FRIENDLY_STABLE', signal_type: 'QUANT',
    strategy: 'strong_bull_trend', pool: 'rotational', opened_at: new Date(0), state: 'open',
    chosen_entry_mode: null, entry_fill_policy: null, entry_fee_rate: null,
    maker_limit_price: null, maker_placed_at: null, maker_deadline: null,
    calibration_epoch: 3, calibration_source: 'vts', context: {}, ...over,
  });
  const trade = { id: 't1', symbol: 'BTC/USD', assetClass: 'crypto_spot' } as unknown as OpenVirtualTradeRecord;

  beforeEach(() => { dbReturn.length = 0; mockExecute.mockClear(); });

  it.each([
    [{ calibration_epoch: 3 }, 3, 'vts'],
    [{ calibration_epoch: '0' }, 0, 'vts'],               // pre-deploy, unstamped
    [{ calibration_source: 'paper_sim' }, 3, 'paper_sim'], // a shadow row
  ])('control: %o rehydrates', async (over, epoch, source) => {
    dbReturn.push({ rows: [row(over)] });
    const [r] = await rehydrateOpenTrades();
    expect(r.calibrationEpoch).toBe(epoch);
    expect(r.calibrationSource).toBe(source);
  });

  it('a context blob cannot override the typed stamp columns', async () => {
    dbReturn.push({ rows: [row({ context: { calibrationEpoch: 99, calibrationSource: 'live' } })] });
    const [r] = await rehydrateOpenTrades();
    expect(r).toMatchObject({ calibrationEpoch: 3, calibrationSource: 'vts' });
  });

  it.each([null, undefined, 1.5, -1, 'x'])('calibration_epoch %s throws', async (v) => {
    dbReturn.push({ rows: [row({ calibration_epoch: v })] });
    await expect(rehydrateOpenTrades()).rejects.toThrow(/calibration_epoch .* is not a whole number >= 0/);
  });

  it.each([null, '', 'backtest', 'VTS'])('calibration_source %s throws', async (v) => {
    dbReturn.push({ rows: [row({ calibration_source: v })] });
    await expect(rehydrateOpenTrades()).rejects.toThrow(/calibration_source .* is not a learning source/);
  });

  it.each([
    [{ carry: { epoch: -1, source: 'vts' } }, /carried epoch -1/],
    [{ carry: { epoch: 1.5, source: 'vts' } }, /carried epoch 1.5/],
    [{ carry: { epoch: 2, source: 'backtest' } }, /carried source 'backtest'/],
    [{ resolve: 'backtest' }, /unknown learning source 'backtest'/],
  ])('insertOpenTrade refuses %o before writing', async (policy, msg) => {
    await expect(insertOpenTrade(trade, policy as never)).rejects.toThrow(msg);
    expect(mockExecute).not.toHaveBeenCalled();
  });
});

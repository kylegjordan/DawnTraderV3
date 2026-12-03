// B-SYMBOL-CLASS-IDENTITY (sprint row 19, #1024) — plan item P2(b), the hand-built-key fence (OBJ-3).
//
// After P6-P15 every colliding store is keyed through server/markets/asset-symbol-key.ts and every
// per-instrument alert key through server/services/instrument-alert-keys.ts. A key assembled by hand
// beside them is how a store drifts back to a ticker-only or differently-normalised key, so a coin
// and an xStock on one ticker (DASH is Dash and DoorDash) collide again. This fence fails on two shapes:
//   (i)  an instrument alert family's key built by hand anywhere in server/ or shared/
//        (`price-skip-${mode}-…`, 'close-refused-' + …) instead of through instrumentAlertKey;
//   (ii) a class and a symbol joined by hand inside a template literal (`${assetClass}|${symbol}`,
//        `${cls}:${sym}`) at a census site — any file that imports the key module, plus the RTB root.
// Allowed lines are matched by their exact source text, each must be seen exactly once, so a copy
// or a moved line still trips the fence. Every allowance below is a line that is NOT a store key:
//   - venue-quiet-alerting :180/:194 read the PRE-P12 price-skip key so the cutover can retire it
//     (P12 follow-up deletes both together with the legacy reader);
//   - instrument-alert-keys / micro-execution: the de-duplication text of a refusal warning;
//   - ready_to_buy_service: the hourly priced-share log tally, which already carries the class;
//   - vts-runner: VTS cooldown / setup keys that carry class, symbol AND strategy.
// POSITIVE CONTROLS: the scanner cases below; mutation-proved while writing by adding a hand key to a
// census file and watching the census test fail.
// G5b (b) re-dispatch adds (iii): the FeedCarriedSymbol brand (kraken-websocket-adapter.ts) is what makes the Kraken WS
// feed's doors refuse a bare ticker list at compile time. A cast mints the brand without the class check, so a cast or
// a type assertion to it anywhere in server/ or shared/ is allowed only at its one minting line in splitByCarriedClass,
// reached after carriesClass accepted the entry's stored class. (An `any` argument also passes the doors; no text
// fence reaches that, which the brand test states.)
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { INSTRUMENT_ALERT_FAMILIES } from '../../services/instrument-alert-keys';

const ROOT = process.cwd();

function tsFiles(dir: string): string[] {
  const acc: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) acc.push(...tsFiles(full));
    else if (/\.ts$/.test(name) && !/\.(test|d)\.ts$/.test(name)) acc.push(relative(ROOT, full).split(sep).join('/'));
  }
  return acc;
}

/** Non-comment code of one line, trailing line comment stripped; null for a comment line. */
function codeOf(raw: string): string | null {
  const t = raw.trim();
  if (t.startsWith('//') || t.startsWith('*') || t.startsWith('/*')) return null;
  return t.replace(/\s\/\/.*$/, '');
}

function scan(src: string, hit: (code: string) => boolean): Array<{ line: number; text: string }> {
  const out: Array<{ line: number; text: string }> = [];
  src.split(/\r?\n/).forEach((raw, i) => {
    const c = codeOf(raw);
    if (c !== null && hit(c)) out.push({ line: i + 1, text: c });
  });
  return out;
}

const FAMILY_RES = INSTRUMENT_ALERT_FAMILIES.map(
  (f) => new RegExp('[`\'"]' + f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '-(\\$\\{|[`\'"]\\s*\\+)'),
);
export const handFamilyKey = (code: string) => FAMILY_RES.some((re) => re.test(code));

const CLASSISH = /class|cls/i;
const SYMISH = /sym|pair|ticker|instrument/i;   // G5b: a shared ticker is the same key whatever the variable is called
/** True when two ADJACENT interpolations joined by exactly | or : name a class and a symbol. */
export function handClassSymbolKey(code: string): boolean {
  const re = /\$\{([^{}]*)\}(?=([|:])\$\{([^{}]*)\})/g;   // lookahead: overlapping pairs are all seen
  for (const m of code.matchAll(re)) {
    const a = m[1], b = m[3];
    if ((CLASSISH.test(a) && SYMISH.test(b)) || (SYMISH.test(a) && CLASSISH.test(b))) return true;
  }
  return false;
}

const KEY_MODULE = 'server/markets/asset-symbol-key.ts';
const ALL = [...tsFiles(join(ROOT, 'server')), ...tsFiles(join(ROOT, 'shared'))].filter((f) => !f.startsWith('server/tests/'));
const read = (rel: string) => readFileSync(join(ROOT, rel), 'utf8');
const importsKeyModule = (src: string) => /from ['"][^'"]*\/asset-symbol-key(\.js)?['"]/.test(src);
const CENSUS = ALL.filter((f) => f !== KEY_MODULE && (f.startsWith('server/core/rtb/') || importsKeyModule(read(f))));

const ALLOWED_FAMILY: Record<string, string[]> = {
  'server/services/venue-quiet-alerting.ts': [
    'return new RegExp(`^${escapeRegExpLiteral(`price-skip-${mode}-`)}([A-Z0-9.]+/[A-Z0-9]{${QUOTE_LEN_MIN},${QUOTE_LEN_MAX}})$`);',
    'const legacyPriceSkipKey = (mode: string, symbol: string) => `price-skip-${mode}-${symbol}`;',
  ],
};
const ALLOWED_PAIR: Record<string, string[]> = {
  'server/core/rtb/ready_to_buy_service.ts': ['const k = `${cls}|${symbol}`;'],
  'server/services/instrument-alert-keys.ts': ['const input = `${family}|${mode}|${String(assetClass)}|${String(symbol)}`;'],
  'server/services/micro-execution-service.ts': ['const input = `${site}:${assetClass}:${symbol}`;'],
  'server/services/vts-runner.ts': [
    'recentCloses.set(`${assetClass}:${trade.symbol}:${trade.strategy}`, Date.now());',
    'const cooldownKey = `${assetClass}:${symbol}:${strategy}`;',
    'const setupKey = `${input.assetClass}:${input.symbol}:${input.strategy}`;',
    'const key = `${assetClass}:${symbol}:${strategy}`;',
  ],
};

export const brandCast = (code: string) => /\bas\s+FeedCarriedSymbol\b|(?<![\w$])<FeedCarriedSymbol>/.test(code);   // a generic argument (ReadonlyArray<...>) is a type, not an assertion
const ALLOWED_CAST: Record<string, string[]> = {
  'server/exchanges/kraken/kraken-websocket-adapter.ts': [
    'if (!carried.includes(p.symbol as FeedCarriedSymbol)) carried.push(p.symbol as FeedCarriedSymbol);',
  ],
};

function fence(files: string[], hit: (code: string) => boolean, allowed: Record<string, string[]>) {
  const offenders: string[] = [];
  const seen = new Map<string, number>();
  for (const rel of files) {
    for (const h of scan(read(rel), hit)) {
      if ((allowed[rel] ?? []).includes(h.text)) { const k = `${rel}  ${h.text}`; seen.set(k, (seen.get(k) ?? 0) + 1); continue; }
      offenders.push(`${rel}:${h.line}  ${h.text}`);
    }
  }
  const expected = Object.entries(allowed).flatMap(([rel, lines]) => lines.map((l) => `${rel}  ${l}`));
  return { offenders, counts: expected.map((k) => [k, seen.get(k) ?? 0] as const) };
}

describe('B-SYMBOL-CLASS-IDENTITY P2(b): no hand-built key beside the key modules', () => {
  it('the family scanner catches a hand-built alert key and ignores the builder and other families (controls)', () => {
    expect(handFamilyKey('const k = `price-skip-${mode}-${symbol}`;')).toBe(true);
    expect(handFamilyKey("const k = 'close-refused-' + mode + '-' + symbol;")).toBe(true);
    expect(handFamilyKey('const k = "flatten-left-open-" + mode;')).toBe(true);
    expect(handFamilyKey('const k = `price-skip-config-${mode}-${cls}`;')).toBe(false);      // config family, not instrument
    expect(handFamilyKey('return `${family}-${mode}-`;')).toBe(false);                     // the builder itself
    expect(handFamilyKey("const k = instrumentAlertKey('price-skip', mode, cls, symbol);")).toBe(false);
    expect(codeOf('// `price-skip-${mode}-${symbol}` was the old key')).toBeNull();
  });

  it('the class+symbol scanner catches adjacent joins, including overlapping ones (controls)', () => {
    expect(handClassSymbolKey('const k = `${assetClass}|${symbol}`;')).toBe(true);
    expect(handClassSymbolKey('const k = `${sym}:${cls}`;')).toBe(true);
    expect(handClassSymbolKey('const k = `${site}:${assetClass}:${symbol}`;')).toBe(true);   // second pair overlaps the first
    expect(handClassSymbolKey('const k = `${assetClass}|${pair}`;')).toBe(true);              // G5b: a pair is a symbol
    expect(handClassSymbolKey('const k = `${ticker}:${cls}`;')).toBe(true);
    expect(handClassSymbolKey('const k = `${p.assetClass}|${p.instrument}`;')).toBe(true);
    expect(handClassSymbolKey('const k = assetSymbolKey(assetClass, symbol);')).toBe(false);
    expect(handClassSymbolKey('const k = `${assetClass}-${symbol}`;')).toBe(false);          // not a | or : join
    expect(handClassSymbolKey('log(`class=${assetClass} symbol=${symbol}`);')).toBe(false);  // not adjacent
  });

  it('the walk reaches the census (instrument can speak)', () => {
    for (const f of [
      'server/asset_classes/xstock_spot/universe-service.ts', 'server/core/cache/cost-cache.ts',
      'server/core/metrics/regime-phase.ts', 'server/services/instrument-alert-keys.ts',
      'server/services/live-pricing-adapter.ts', 'server/services/market-context-engine.ts',
      'server/services/market-volume-cache.ts', 'server/services/micro-execution-service.ts',
      'server/services/price-cache.ts', 'server/services/rtb-refresh-service.ts',
      'server/services/venue-quiet-alerting.ts', 'server/services/vts-runner.ts',
      'server/core/rtb/ready_to_buy_service.ts',
    ]) expect(CENSUS).toContain(f);
    expect(CENSUS).not.toContain(KEY_MODULE);
    expect(ALL).toContain('shared/schema.ts');
  });

  it('(i) no instrument alert key is built by hand anywhere in server/ or shared/', () => {
    const { offenders, counts } = fence(ALL, handFamilyKey, ALLOWED_FAMILY);
    expect(offenders).toEqual([]);
    for (const [k, n] of counts) expect([k, n]).toEqual([k, 1]);
  });

  it('(ii) no class and symbol are joined by hand at a census site', () => {
    const { offenders, counts } = fence(CENSUS, handClassSymbolKey, ALLOWED_PAIR);
    expect(offenders).toEqual([]);
    for (const [k, n] of counts) expect([k, n]).toEqual([k, 1]);
  });

  it('the brand-cast scanner catches a cast and an assertion and ignores the type in a signature (controls)', () => {
    expect(brandCast('const s = bare as FeedCarriedSymbol[];')).toBe(true);
    expect(brandCast('const s = <FeedCarriedSymbol>x;')).toBe(true);
    expect(brandCast('foo(x as unknown as FeedCarriedSymbol);')).toBe(true);
    expect(brandCast('async getI7CoverageMap(activePositionSymbols: ReadonlyArray<FeedCarriedSymbol>): Promise<Array<{')).toBe(false);
    expect(brandCast('import type { FeedCarriedSymbol } from "../exchanges/kraken/kraken-websocket-adapter.js";')).toBe(false);
  });

  it('(iii) the FeedCarriedSymbol brand is minted by a cast only at its one site in splitByCarriedClass', () => {
    const { offenders, counts } = fence(ALL, brandCast, ALLOWED_CAST);
    expect(offenders).toEqual([]);
    for (const [k, n] of counts) expect([k, n]).toEqual([k, 1]);
  });
});

/**
 * B-SYMBOL-CLASS-IDENTITY (row 19, #1024) G5b condition (b) — the Kraken WS feed's per-symbol doors take only
 * symbols the feed ACCEPTED for its own class, so the compiler finds every caller that builds its list from
 * ticker strings alone (an xStock on a coin's ticker, DASH/USD, would read as the coin).
 *
 * WHY THIS FILE RUNS THE COMPILER ITSELF: test files are excluded from tsc (tsconfig.json `exclude:
 * "**\/*.test.ts"`) and vitest does not type-check, so a `// @ts-expect-error` written in a test file is never
 * graded by anything. Here the TypeScript compiler API builds a program around one in-memory snippet that calls
 * every door, and the test reads that snippet's diagnostics:
 *   B1 a bare string[] handed to each door is a type error, one per door (code per DOORS entry: 2345 for a
 *      list argument; the tick-health provider's callback errors on its return type)
 *      (mutation: widen any door's parameter back to string[] — that door's line goes clean and B1 fails);
 *   B2 POSITIVE CONTROL — the same calls with FeedCarriedSymbol[] (what splitByCarriedClass returns)
 *      compile with no error, so B1 is not an instrument that errors on everything;
 *   B3 the escape hatches, stated rather than hidden: a cast to FeedCarriedSymbol[] compiles (the cast-site
 *      fence in the hand-key test holds the brand to its one minting site), and an `any[]` argument compiles
 *      (no fence reaches it; the G5b census found the one `any` site by hand — server/index.ts startup audit).
 */
import { describe, it, expect, beforeAll } from 'vitest';
import ts from 'typescript';
import { resolve, join } from 'node:path';

const ROOT = process.cwd();
const SNIPPET = join(ROOT, 'server', 'tests', 'unit', '__feed_carried_brand_snippet__.ts');

const DOORS = [
  'krakenWebSocketAdapter.getI7SubscriptionMap(ARG);',
  'krakenWebSocketAdapter.auditWebSocketCoverage(ARG);',
  'krakenWebSocketAdapter.validateSymbolMapIntegrity(ARG);',
  'krakenWebSocketAdapter.getI7CoverageMap(ARG);',
  'krakenWebSocketAdapter.getI8CSubscriptionHealth(ARG);',
  'listUnmappableSymbols(ARG);',
  'krakenAssetPairsService.auditSymbols(ARG);',
  // the eighth door (G5b (b) fold-in): the 60 s price-tick health log, and the provider that feeds it
  'krakenWebSocketAdapter.logPriceTickHealth(ARG);',
  'krakenWebSocketAdapter.startPriceTickHealthLogging(() => ARG);',
];

const HEADER = [
  "import { krakenWebSocketAdapter, type FeedCarriedSymbol } from '../../exchanges/kraken/kraken-websocket-adapter.js';",
  "import { listUnmappableSymbols } from '../../markets/kraken-symbol-resolver.js';",
  "import { krakenAssetPairsService } from '../../markets/kraken-asset-pairs-service.js';",
  'declare const bare: string[];',
  'declare const carried: FeedCarriedSymbol[];',
  'declare const untyped: any[];',
  'export async function probe() {',
];

/** Line (1-based) at which each block of door calls starts, and the snippet text. */
function buildSnippet() {
  const lines = [...HEADER];
  const blocks: Record<string, number> = {};
  for (const [name, arg] of [['bare', 'bare'], ['carried', 'carried'], ['cast', 'bare as FeedCarriedSymbol[]'], ['untyped', 'untyped']] as const) {
    blocks[name] = lines.length + 1;
    for (const d of DOORS) lines.push('  ' + d.replace('ARG', arg));
  }
  lines.push('}');
  return { text: lines.join('\n'), blocks };
}

let byLine: Map<number, number[]>;
let blocks: Record<string, number>;

beforeAll(() => {
  const cfg = ts.readConfigFile(resolve(ROOT, 'tsconfig.json'), ts.sys.readFile);
  const parsed = ts.parseJsonConfigFileContent(cfg.config, ts.sys, ROOT);
  const options = { ...parsed.options, noEmit: true, incremental: false, tsBuildInfoFile: undefined };
  const built = buildSnippet();
  blocks = built.blocks;
  const host = ts.createCompilerHost(options);
  const getSourceFile = host.getSourceFile.bind(host);
  host.getSourceFile = (fileName, lang, onError, create) =>
    resolve(fileName) === resolve(SNIPPET)
      ? ts.createSourceFile(fileName, built.text, lang, true)
      : getSourceFile(fileName, lang, onError, create);
  const fileExists = host.fileExists.bind(host);
  host.fileExists = (f) => resolve(f) === resolve(SNIPPET) || fileExists(f);
  const program = ts.createProgram({ rootNames: [SNIPPET], options, host });
  const sf = program.getSourceFile(SNIPPET)!;
  byLine = new Map();
  for (const d of program.getSemanticDiagnostics(sf)) {
    const line = sf.getLineAndCharacterOfPosition(d.start ?? 0).line + 1;
    byLine.set(line, [...(byLine.get(line) ?? []), d.code]);
  }
}, 120_000);

/** The error a bare string[] raises at each door: 2345 (argument not assignable) for a list argument; 2322 (type not
 *  assignable) for the tick-health provider, where the error lands on the callback's returned list. */
const bareCode = (d: string) => (d.includes('() => ARG') ? 2322 : 2345);
const codesFor = (block: string) => DOORS.map((_, i) => byLine.get(blocks[block] + i) ?? []);

describe('B-SYMBOL-CLASS-IDENTITY G5b (b): the feed doors take FeedCarriedSymbol, checked by the compiler', () => {
  it('B1. a bare string[] is a type error at every door', () => {
    expect(codesFor('bare')).toEqual(DOORS.map((d) => [bareCode(d)]));
  });

  it('B2. POSITIVE CONTROL: FeedCarriedSymbol[] compiles at every door, and nothing else in the snippet errors', () => {
    expect(codesFor('carried')).toEqual(DOORS.map(() => []));
    const doorLines = new Set(DOORS.map((_, i) => blocks.bare + i));
    expect([...byLine.keys()].filter((l) => !doorLines.has(l))).toEqual([]);
  });

  it('B3. the escape hatches the compiler cannot see: a cast and an any[] both compile (fenced or censused elsewhere)', () => {
    expect(codesFor('cast')).toEqual(DOORS.map(() => []));
    expect(codesFor('untyped')).toEqual(DOORS.map(() => []));
  });
});

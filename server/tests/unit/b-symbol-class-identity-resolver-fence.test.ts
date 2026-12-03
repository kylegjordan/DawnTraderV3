// B-SYMBOL-CLASS-IDENTITY (sprint row 19, #1024) — plan item P2(a), the resolver fence.
//
// On the active path the asset class is the carried STAMP, never re-derived from the ticker:
// one ticker can name two instruments (a plain-form xStock and a crypto pair), so a symbol
// resolver here can silently put an xStock on crypto friction or a crypto knob row.
// This fence fails if any resolver CALL appears under the four active-path roots.
//
// The one site it once allowed, engine feePercentFor (`:611` at the pre-audit ref), was converted
// LAST under Langston's Step-2 condition (plan P4) after both callers were proved to pass the stamp;
// P4 deleted the allowance, so the fence now admits no resolver call at all.
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const ROOT = process.cwd();
const RESOLVER_CALL = /\b(?:safeResolveAssetClass|resolveAssetClass)\s*\(/;

/** Resolver calls on non-comment lines of one source text. Exported shape kept local for the controls. */
export function resolverCallLines(src: string): Array<{ line: number; text: string }> {
  const out: Array<{ line: number; text: string }> = [];
  src.split(/\r?\n/).forEach((raw, i) => {
    const t = raw.trim();
    if (t.startsWith('//') || t.startsWith('*') || t.startsWith('/*')) return;
    const code = t.replace(/\/\/.*$/, '');
    if (RESOLVER_CALL.test(code)) out.push({ line: i + 1, text: t });
  });
  return out;
}

function tsFiles(dir: string, keep: (rel: string) => boolean): string[] {
  const acc: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) acc.push(...tsFiles(full, keep));
    else if (/\.ts$/.test(name) && !/\.test\.ts$/.test(name)) {
      const rel = relative(ROOT, full).split(sep).join('/');
      if (keep(rel)) acc.push(rel);
    }
  }
  return acc;
}

const FENCED: string[] = [
  ...tsFiles(join(ROOT, 'server/services'), (rel) => /^server\/services\/active-[^/]+\.ts$/.test(rel)),
  ...tsFiles(join(ROOT, 'server/core/rtb'), () => true),
  ...tsFiles(join(ROOT, 'server/core/filters'), () => true),
  ...tsFiles(join(ROOT, 'server/core/calculations'), () => true),
];

// OBJ-3, Group B of the pre-audit: the five shared readers whose bare-ticker key forced a guess.
// Each now carries the class (P6a, P7, P10 and the MCE pair-scan fix), so each is fenced by name.
const GROUP_B: string[] = [
  'server/services/market-context-engine.ts',
  'server/services/live-pricing-adapter.ts',
  'server/services/market-indicators.ts',
  'server/services/rtb-refresh-service.ts',
  'server/services/feed-integrity-monitor.ts',
  // G2a r2 (Langston fix B): two active-path files outside the active-* glob. Neither calls a resolver
  // at this ref; fenced by name so a re-introduced ticker guess fails here, not in review.
  'server/services/signal-orchestrator.ts',
  'server/services/trailing-exit-controller.ts',
];

describe('B-SYMBOL-CLASS-IDENTITY OBJ-3: no symbol resolver in the Group B readers', () => {
  it('every named file exists (instrument can speak)', () => {
    for (const rel of GROUP_B) expect(statSync(join(ROOT, rel)).isFile()).toBe(true);
  });

  it('no Group B file calls a resolver', () => {
    const offenders: string[] = [];
    for (const rel of GROUP_B) {
      for (const hit of resolverCallLines(readFileSync(join(ROOT, rel), 'utf8'))) offenders.push(`${rel}:${hit.line}  ${hit.text}`);
    }
    expect(offenders).toEqual([]);
  });
});

describe('B-SYMBOL-CLASS-IDENTITY P2(a): no symbol resolver on the active path', () => {
  it('the scanner catches a call and ignores comments (negative and positive controls)', () => {
    expect(resolverCallLines("const c = safeResolveAssetClass(sym, 'kraken');")).toHaveLength(1);
    expect(resolverCallLines('const c = resolveAssetClass (sym);')).toHaveLength(1);
    expect(resolverCallLines("// safeResolveAssetClass(sym, 'kraken') was removed")).toHaveLength(0);
    expect(resolverCallLines(" * safeResolveAssetClass(symbol, …) in a doc block")).toHaveLength(0);
    expect(resolverCallLines("const c = asValidAssetClass(x); // not safeResolveAssetClass(sym)")).toHaveLength(0);
    expect(resolverCallLines("import { safeResolveAssetClass } from 'x';")).toHaveLength(0);
  });

  it('the file walk reaches every fenced root (instrument can speak)', () => {
    expect(FENCED).toContain('server/services/active-execution-engine.ts');
    expect(FENCED.some((f) => f.startsWith('server/core/rtb/'))).toBe(true);
    expect(FENCED.some((f) => f.startsWith('server/core/filters/'))).toBe(true);
    expect(FENCED.some((f) => f.startsWith('server/core/calculations/'))).toBe(true);
    expect(FENCED).not.toContain('server/services/rtb-refresh-service.ts'); // not active-*, Group B (P10)
  });

  it('no fenced file calls a resolver (P4 removed the last allowance)', () => {
    const offenders: string[] = [];
    for (const rel of FENCED) {
      for (const hit of resolverCallLines(readFileSync(join(ROOT, rel), 'utf8'))) offenders.push(`${rel}:${hit.line}  ${hit.text}`);
    }
    expect(offenders).toEqual([]);
  });
});

// G2b r2 (Langston 1577611012897640470): the fee leaf (feePercentFor and the friction read behind it)
// can refuse with FeeUnpricedError. Each production order call must route that refusal to the
// close-refusal counter / recordOpenFailed instead of escaping the cycle. The census pins exactly one
// call site each and proves each sits inside a try whose catch tests for FeeUnpricedError.
const ENGINE = 'server/services/active-execution-engine.ts';

export function orderCallGuards(src: string, method: 'openOrder' | 'closeOrder'): Array<{ line: number; guarded: boolean }> {
  const lines = src.split(/\r?\n/);
  const call = new RegExp(String.raw`\borderPlacer\.` + method + String.raw`\s*\(`);
  const out: Array<{ line: number; guarded: boolean }> = [];
  lines.forEach((raw, i) => {
    const t = raw.trim();
    if (t.startsWith('//') || t.startsWith('*') || !call.test(t)) return;
    const before = lines.slice(Math.max(0, i - 4), i + 1).join('\n');
    const catchAt = lines.findIndex((l, j) => j > i && /\bcatch\s*\(\s*feeErr\s*\)/.test(l));
    const after = catchAt < 0 ? '' : lines.slice(catchAt, catchAt + 3).join('\n');
    out.push({ line: i + 1, guarded: /\btry\s*\{/.test(before) && /instanceof FeeUnpricedError/.test(after) && catchAt - i < 30 });
  });
  return out;
}

describe('B-SYMBOL-CLASS-IDENTITY G2b r2: every order call routes a fee refusal', () => {
  it('the census catches an unguarded call and a guarded one (controls)', () => {
    expect(orderCallGuards('const f = await this.orderPlacer.openOrder({});', 'openOrder')).toEqual([{ line: 1, guarded: false }]);
    const guarded = ['try {', '  f = await this.orderPlacer.closeOrder({});', '} catch (feeErr) {', '  if (!(feeErr instanceof FeeUnpricedError)) throw feeErr;', '}'].join('\n');
    expect(orderCallGuards(guarded, 'closeOrder')).toEqual([{ line: 2, guarded: true }]);
    expect(orderCallGuards('// this.orderPlacer.openOrder( in a comment', 'openOrder')).toEqual([]);
  });

  for (const method of ['openOrder', 'closeOrder'] as const) {
    it(`exactly one production ${method} call, and it is guarded`, () => {
      const hits = orderCallGuards(readFileSync(join(ROOT, ENGINE), 'utf8'), method);
      expect(hits).toHaveLength(1);
      expect(hits[0].guarded).toBe(true);
    });
  }

  it('no other production file calls the order placer', () => {
    const offenders: string[] = [];
    const all = tsFiles(join(ROOT, 'server'), (rel) => !rel.includes('/tests/') && rel !== ENGINE);
    for (const rel of all) {
      const src = readFileSync(join(ROOT, rel), 'utf8');
      for (const m of ['openOrder', 'closeOrder'] as const) for (const h of orderCallGuards(src, m)) offenders.push(`${rel}:${h.line} ${m}`);
    }
    expect(offenders).toEqual([]);
  });

  // G2b r2 fence note (Langston 1577639759977644245): the call census above matches the literal receiver
  // `orderPlacer.`, so a second consumer naming its field anything else would walk past it. This census
  // counts CONSTRUCTIONS of the placer instead, which no field name can hide. Positive control: it must find
  // the engine's own construction, so a broken walk or pattern fails here rather than passing on silence.
  it('the order placer is constructed in exactly one production place, the engine', () => {
    const NEW_PLACER = /\bnew\s+PaperOrderPlacer\s*\(/;
    const sites: string[] = [];
    for (const rel of tsFiles(join(ROOT, 'server'), (r) => !r.includes('/tests/'))) {
      readFileSync(join(ROOT, rel), 'utf8').split(/\r?\n/).forEach((raw, i) => {
        const t = raw.trim();
        if (t.startsWith('//') || t.startsWith('*') || t.startsWith('/*')) return;
        if (NEW_PLACER.test(t.replace(/\/\/.*$/, ''))) sites.push(`${rel}:${i + 1}`);
      });
    }
    expect(sites).toHaveLength(1);
    expect(sites[0].startsWith(`${ENGINE}:`)).toBe(true);
  });
});

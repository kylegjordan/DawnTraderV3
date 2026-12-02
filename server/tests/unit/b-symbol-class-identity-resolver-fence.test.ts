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

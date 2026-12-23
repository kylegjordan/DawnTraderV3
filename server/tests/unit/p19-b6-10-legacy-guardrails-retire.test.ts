/**
 * P19-B6.10 — REAPPEARANCE FENCE for the retired legacy guardrails pieces (rule 18).
 *
 * Deleted in this batch, with the `public.guardrails` table: the legacy PUT /api/guardrails
 * handler, the throw-only `upsertGuardrails` (interface + implementation), the drizzle
 * `guardrails` table definition, `insertGuardrailsSchema`, and the `Guardrails` /
 * `InsertGuardrails` types. Every one was dead or type-only (pre-audit C-4 census).
 *
 * KEPT, and asserted below as the positive control: the compatibility GET /api/guardrails,
 * held open on the A1 caller question, and the whole V2 path.
 *
 * Each absence check is first shown able to fire: the same predicate must match the archived
 * copy of the removed code in 1-system-manual/_archive/deleted-code/.
 */

import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync, existsSync } from 'fs';
import { join, resolve } from 'path';

const REPO = resolve(__dirname, '../../..');
const read = (p: string) => readFileSync(join(REPO, p), 'utf8');
const ARCH = '1-system-manual/_archive/deleted-code/';
const archived = (key: string) => read(`${ARCH}${key}.20261223-P19-B6.10.ts.removed`);

const ROOTS = ['server', 'shared', 'client/src'] as const;
// Per-root floors (Langston, Step 4 finding 2): a single total floor let server/ alone carry the test
// while a moved or empty root went unscanned. At 27ad1345f the roots held 710, 13 and 185 files.
const ROOT_FLOOR: Record<(typeof ROOTS)[number], number> = { server: 500, shared: 10, 'client/src': 150 };

function sourceFilesByRoot(): Record<string, string[]> {
  const byRoot: Record<string, string[]> = {};
  for (const r of ROOTS) byRoot[r] = sourceFilesUnder(r);
  return byRoot;
}

function sourceFilesUnder(root: string): string[] {
  const out: string[] = [];
  const walk = (dir: string) => {
    if (!existsSync(dir)) return;
    for (const entry of readdirSync(dir)) {
      const p = join(dir, entry);
      if (entry === 'node_modules' || entry === 'tests' || entry === 'legacy') continue;
      const st = statSync(p);
      if (st.isDirectory()) walk(p);
      else if (/\.(ts|tsx)$/.test(entry)) out.push(p);
    }
  };
  walk(join(REPO, root));
  return out;
}

const LEGACY_PUT = /apiRouter\.put\(\s*['"]\/guardrails['"]/;
const LEGACY_UPSERT = /\bupsertGuardrails\s*\(/;
const LEGACY_TABLE = /pgTable\(\s*["']guardrails["']/;
const LEGACY_INSERT_SCHEMA = /\binsertGuardrailsSchema\b/;
const LEGACY_TYPES = /\btype\s+(Guardrails|InsertGuardrails)\s*=/;

describe('P19-B6.10 — retired legacy guardrails pieces stay retired', () => {
  it('controls: every predicate matches the archived removed code', () => {
    expect(archived('routes.putGuardrails')).toMatch(LEGACY_PUT);
    expect(archived('storage.DatabaseStorage.upsertGuardrails')).toMatch(LEGACY_UPSERT);
    expect(archived('storage.IStorage.upsertGuardrails')).toMatch(LEGACY_UPSERT);
    expect(archived('schema.guardrails')).toMatch(LEGACY_TABLE);
    expect(archived('schema.insertGuardrailsSchema')).toMatch(LEGACY_INSERT_SCHEMA);
    expect(archived('schema.GuardrailsTypes')).toMatch(LEGACY_TYPES);
  });

  it('no source file under server/, shared/ or client/src carries any of them', () => {
    const byRoot = sourceFilesByRoot();
    for (const r of ROOTS) expect(byRoot[r].length, `files under ${r}`).toBeGreaterThanOrEqual(ROOT_FLOOR[r]);
    const files = ROOTS.flatMap((r) => byRoot[r]);
    const hits: string[] = [];
    for (const f of files) {
      const s = readFileSync(f, 'utf8');
      for (const [name, re] of [
        ['legacy PUT', LEGACY_PUT], ['upsertGuardrails', LEGACY_UPSERT], ['guardrails pgTable', LEGACY_TABLE],
        ['insertGuardrailsSchema', LEGACY_INSERT_SCHEMA], ['Guardrails types', LEGACY_TYPES],
      ] as const) if (re.test(s)) hits.push(`${f}: ${name}`);
    }
    expect(hits).toEqual([]);
  });

  it('positive control: the held compatibility GET and the V2 path are still present', () => {
    const routes = read('server/routes.ts');
    expect(routes).toMatch(/apiRouter\.get\(\s*['"]\/guardrails['"]/);
    expect(routes).toMatch(/apiRouter\.put\(\s*['"]\/guardrails-v2['"]/);
    const storage = read('server/storage.ts');
    expect(storage).toMatch(/\basync getGuardrailsV2\s*\(/);
    expect(storage).toMatch(/\bupsertGuardrailsV2\s*\(/);
    expect(read('shared/schema.ts')).toMatch(/pgTable\(\s*["']guardrails_v2["']/);
  });
});

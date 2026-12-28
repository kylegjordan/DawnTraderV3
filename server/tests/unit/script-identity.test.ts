/**
 * B-MEASUREMENT-BUILD-STAMP P-12 (pre-audit A-1.3): a script's identity comes from the checkout, read at
 * load, and a dirty checkout is recorded. Written before the module.
 */
import { describe, expect, it } from 'vitest';
import { captureCheckout, identityFrom, ScriptIdentityUnavailableError, type GitRunner } from '../../core/script-identity';
import { exactArchiveBuildShaFrom } from '../../services/data-archive/exact-archive-evidence';

const SHA = 'cb572666b'.padEnd(40, '1');
const ids = { bootId: '00000000-0000-4000-8000-000000000000', processStartedAt: '2026-12-28T00:00:00.000Z', pid: 42 };

function runner(map: Record<string, string | Error>): GitRunner {
  return (args) => {
    const v = map[args.join(' ')];
    if (v === undefined) throw new Error(`unexpected git ${args.join(' ')}`);
    if (v instanceof Error) throw v;
    return v;
  };
}

describe('script-identity: captureCheckout', () => {
  it('a clean checkout gives its HEAD, not dirty', () => {
    expect(captureCheckout(runner({ 'rev-parse HEAD': `${SHA}\n`, 'status --porcelain': '' }))).toEqual({ ok: true, buildSha: SHA, dirty: false });
  });
  it('a modified file makes it dirty', () => {
    expect(captureCheckout(runner({ 'rev-parse HEAD': SHA, 'status --porcelain': ' M server/index.ts\n' }))).toEqual({ ok: true, buildSha: SHA, dirty: true });
  });
  it('an untracked file makes it dirty, the same form dt-deploy refuses on', () => {
    expect(captureCheckout(runner({ 'rev-parse HEAD': SHA, 'status --porcelain': '?? stray.ts\n' }))).toMatchObject({ dirty: true });
  });
  it.each([
    ['a git failure', new Error('fatal: not a git repository')],
    ['a short sha', SHA.slice(0, 12)],
    ['upper case', SHA.toUpperCase()],
    ['empty output', ''],
  ])('refuses %s on HEAD', (_l, head) => {
    const c = captureCheckout(runner({ 'rev-parse HEAD': head as string | Error, 'status --porcelain': '' }));
    expect(c.ok).toBe(false);
  });
  it('refuses when git status fails, rather than calling the tree clean', () => {
    const c = captureCheckout(runner({ 'rev-parse HEAD': SHA, 'status --porcelain': new Error('index.lock') }));
    expect(c).toMatchObject({ ok: false });
  });
});

describe('script-identity: identityFrom', () => {
  it('names the script in its kind', () => {
    expect(identityFrom({ ok: true, buildSha: SHA, dirty: false }, 'b75-retention-sweep', ids))
      .toEqual({ ...ids, buildSha: SHA, dirty: false, kind: 'script:b75-retention-sweep' });
  });
  it('returns a dirty checkout rather than throwing (each writer decides)', () => {
    expect(identityFrom({ ok: true, buildSha: SHA, dirty: true }, 's', ids).dirty).toBe(true);
  });
  it('throws a failure naming the script and the reason', () => {
    expect(() => identityFrom({ ok: false, reason: 'HEAD is not a sha' }, 'b75-retention-sweep', ids))
      .toThrow(ScriptIdentityUnavailableError);
    expect(() => identityFrom({ ok: false, reason: 'HEAD is not a sha' }, 'b75-retention-sweep', ids))
      .toThrow(/b75-retention-sweep.*HEAD is not a sha/);
  });
});

describe('exact-archive producing build (P-4, Langston r2 minor 1)', () => {
  it('a clean checkout gives its HEAD', () => {
    expect(exactArchiveBuildShaFrom(() => identityFrom({ ok: true, buildSha: SHA, dirty: false }, 'b75', ids))).toBe(SHA);
  });
  it('a dirty checkout is refused, because HEAD would not name the code that ran', () => {
    expect(() => exactArchiveBuildShaFrom(() => identityFrom({ ok: true, buildSha: SHA, dirty: true }, 'b75', ids)))
      .toThrow(/dirty/);
  });
  it('an unreadable HEAD is refused with the reason, never a guessed sha', () => {
    expect(() => exactArchiveBuildShaFrom(() => identityFrom({ ok: false, reason: 'git rev-parse HEAD failed' }, 'b75', ids)))
      .toThrow(/unavailable: .*git rev-parse HEAD failed/);
  });
  it('no longer reads the build file (structural)', async () => {
    const { readFileSync } = await import('node:fs');
    const code = readFileSync('server/services/data-archive/exact-archive-evidence.ts', 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    expect(code).not.toMatch(/BUILD_SHA['"]/);
  });
});

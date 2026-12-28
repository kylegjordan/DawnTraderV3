/**
 * B-MEASUREMENT-BUILD-STAMP P-12 (pre-audit A-1.1): the identity module's import posture and its
 * malformed-define handling. Each test was written before the module it tests.
 */
import { describe, expect, it } from 'vitest';
import {
  BuildIdentityUnavailableError,
  bootId,
  buildSha,
  parseBuildSha,
  pid,
  processIdentity,
  processStartedAt,
  requireBuildSha,
} from '../../core/process-identity';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

describe('process-identity: import with the build define absent (vitest runs unbundled)', () => {
  it('imports without throwing and reports no build', () => {
    expect(buildSha).toBeNull();
  });

  it('still mints a boot id, pid and process start', () => {
    expect(bootId).toMatch(UUID);
    expect(pid).toBe(process.pid);
    expect(Number.isNaN(Date.parse(processStartedAt))).toBe(false);
    expect(Date.parse(processStartedAt)).toBeLessThanOrEqual(Date.now());
  });

  it('a writer that requires a build refuses, naming itself', () => {
    expect(() => requireBuildSha('cost-environment-writer')).toThrow(BuildIdentityUnavailableError);
    expect(() => requireBuildSha('cost-environment-writer')).toThrow(/cost-environment-writer/);
  });

  it('the identity record is the module values, kind server', () => {
    expect(processIdentity()).toEqual({ bootId, buildSha: null, pid, processStartedAt, kind: 'server' });
  });
});

describe('process-identity: parseBuildSha (one test per malformed shape)', () => {
  const good = 'cb572666b'.padEnd(40, '0');
  it('accepts 40 lower-case hex', () => expect(parseBuildSha(good)).toBe(good));
  it.each([
    ['the build script fallback', 'unknown'],
    ['upper case', good.toUpperCase()],
    ['39 characters', good.slice(1)],
    ['41 characters', `${good}0`],
    ['a trailing newline', `${good}\n`],
    ['non-hex', `${good.slice(0, 39)}g`],
    ['empty', ''],
    ['undefined', undefined],
    ['a number', 1234],
  ])('refuses %s', (_label, raw) => expect(parseBuildSha(raw)).toBeNull());
});

describe('process-identity: define versus file (A-1.2 — the running build, never the file on disk)', () => {
  it('a bundle carries its own define even when dist/BUILD_SHA names another build', async () => {
    const { build } = await import('esbuild');
    const { mkdirSync, mkdtempSync, writeFileSync, rmSync } = await import('node:fs');
    const { join } = await import('node:path');
    const { tmpdir } = await import('node:os');
    const { pathToFileURL } = await import('node:url');
    const running = 'a'.repeat(40);
    const onDisk = 'b'.repeat(40);
    const dir = mkdtempSync(join(tmpdir(), 'process-identity-'));
    try {
      mkdirSync(join(dir, 'dist'));
      writeFileSync(join(dir, 'dist', 'BUILD_SHA'), `${onDisk}\n`); // where every file reader looks (cwd-relative)
      const out = join(dir, 'bundle.mjs');
      await build({
        entryPoints: ['server/core/process-identity.ts'], bundle: true, platform: 'node', format: 'esm',
        outfile: out, define: { __DAWNTRADER_BUILD_SHA__: JSON.stringify(running) }, logLevel: 'silent',
      });
      const cwd = process.cwd();
      process.chdir(dir); // a per-call file reader would now find `onDisk`
      try {
        const mod = await import(pathToFileURL(out).href);
        expect(mod.buildSha).toBe(running);
        expect(mod.requireBuildSha('test-writer')).toBe(running);
      } finally {
        process.chdir(cwd);
      }
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('a bundle whose define is malformed reports null and does not throw at import', async () => {
    const { build } = await import('esbuild');
    const { mkdtempSync, rmSync } = await import('node:fs');
    const { join } = await import('node:path');
    const { tmpdir } = await import('node:os');
    const { pathToFileURL } = await import('node:url');
    const dir = mkdtempSync(join(tmpdir(), 'process-identity-'));
    try {
      const out = join(dir, 'bundle.mjs');
      await build({
        entryPoints: ['server/core/process-identity.ts'], bundle: true, platform: 'node', format: 'esm',
        outfile: out, define: { __DAWNTRADER_BUILD_SHA__: JSON.stringify('unknown') }, logLevel: 'silent',
      });
      const mod = await import(pathToFileURL(out).href);
      expect(mod.buildSha).toBeNull();
      expect(() => mod.requireBuildSha('test-writer')).toThrow(/test-writer/);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

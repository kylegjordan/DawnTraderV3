/**
 * B-ENTRY-GATE (`#1224`) increment A, P9 — the RTB refresh's diagnostic trace writes again.
 *
 * `logRtbTrace` called `require('fs')` inside an ESM bundle (esbuild `--format=esm`, package `"type": "module"`), so
 * `require` threw into an empty catch and nothing was ever written: staging held no `logs/rtb_refresh_trace_*.log` on
 * 2026-11-05. It now imports `node:fs`. The trace writes STATUS TRANSITIONS only (Directive 8.8.4-A3.R8's intent); an
 * unchanged status is not a line.
 *
 * The second file this test once covered, `logs/diagnostics/sqe_rejections.log`, was REMOVED by B-NETEV-REFUSAL-INSTRUMENT
 * (row 152) P-3 under ruling R-2: a B1 refusal's durable record is now its signal_eval_archive row, written by
 * captureArchivedRefusal. The last describe block fences that removal and that the archive write stands in its place.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';

const fsCalls = vi.hoisted(() => ({ append: [] as Array<[string, string]>, failNext: false }));
// Step-4 r3 (Langston): the EXACT target and its directory, nothing broader — a wider predicate could swallow an unrelated
// logs/ write elsewhere in the import graph and still read green. (Row 152 P-3 removed the second target, sqe_rejections.)
const isDiagLog = vi.hoisted(() => (p: unknown) =>
  /[\\/]logs$|[\\/]logs[\\/]rtb_refresh_trace_\d{8}\.log$/.test(String(p)));
vi.mock('node:fs', async (orig) => {
  const actual = await orig<typeof import('node:fs')>();
  return {
    ...actual,
    // Only the diagnostic trace target is faked. Every other path — e.g. a module's own state file read at import
    // (regime-phase-store) — goes to the real fs, so this fixture cannot tell another module that a missing file exists.
    // (CI run 42028660545 failed to LOAD this file when `existsSync` answered true for everything.)
    existsSync: (p: unknown) => (isDiagLog(p) ? true : actual.existsSync(p as string)),
    mkdirSync: (p: unknown, o?: unknown) => (isDiagLog(p) ? undefined : actual.mkdirSync(p as string, o as any)),
    appendFileSync: (p: unknown, d: unknown, o?: unknown) => {
      if (!isDiagLog(p)) return actual.appendFileSync(p as string, d as string, o as any);
      if (fsCalls.failNext) { fsCalls.failNext = false; throw new Error('disk full'); }
      fsCalls.append.push([String(p), String(d)]);
    },
  };
});
vi.mock('../../db.js', () => ({ db: {} }));
vi.mock('../../storage', () => ({ storage: { getRtbSignals: vi.fn(async () => []) } }));
vi.mock('../../lib/event-bus', () => ({ eventBus: { onPromotion: () => {}, on: vi.fn(), emit: vi.fn() } }));
vi.mock('../../services/central-clock', () => ({
  centralClock: { subscribe: vi.fn(), unsubscribe: vi.fn(), start: vi.fn(), getTickNumber: () => 0, getIsRunning: () => false },
}));

import { readyToBuyService } from '../../core/rtb/ready_to_buy_service';
const svc = readyToBuyService as unknown as Record<string, (...a: unknown[]) => void>;

beforeEach(() => { fsCalls.append.length = 0; fsCalls.failNext = false; });

describe('P9 — the refresh diagnostics reach the file system under ESM', () => {
  it('a status transition writes one JSON line to logs/rtb_refresh_trace_<date>.log', () => {
    svc.logRtbTrace('paper', 'BTC/USD', 'vwap_pullback', 'reconfirmed', 'deleted', 'SQE_failure');
    expect(fsCalls.append).toHaveLength(1);
    const [path, line] = fsCalls.append[0];
    expect(path).toMatch(/logs[\\/]rtb_refresh_trace_\d{8}\.log$/);
    expect(JSON.parse(line)).toMatchObject({ mode: 'paper', symbol: 'BTC/USD', oldStatus: 'reconfirmed', newStatus: 'deleted', trigger: 'SQE_failure' });
  });
  it('an unchanged status is not a line (no reconfirmed → reconfirmed flood)', () => {
    svc.logRtbTrace('paper', 'BTC/USD', 'vwap_pullback', 'reconfirmed', 'reconfirmed', 'refresh');
    expect(fsCalls.append).toHaveLength(0);
  });
  it('a failed write is warned once, never thrown into the refresh', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    fsCalls.failNext = true;
    expect(() => svc.logRtbTrace('paper', 'X/USD', 's', 'reconfirmed', 'deleted', 'SQE_failure')).not.toThrow();
    fsCalls.failNext = true;
    expect(() => svc.logRtbTrace('paper', 'X/USD', 's', 'reconfirmed', 'deleted', 'SQE_failure')).not.toThrow();
    const failWarns = warn.mock.calls.filter((c) => String(c[0]).includes('[DIAG_WRITE_FAILED] rtb_refresh_trace'));
    expect(failWarns).toHaveLength(1);
    warn.mockRestore();
  });
  it('no `require(` is left in the module (the defect class)', () => {
    const src = readFileSync(new URL('../../core/rtb/ready_to_buy_service.ts', import.meta.url), 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    expect(src).not.toMatch(/\brequire\(/);
  });
});

describe('B-NETEV-REFUSAL-INSTRUMENT P-3 (ruling R-2) — the B1 text file is gone and the archive row stands in its place', () => {
  const code = readFileSync(new URL('../../core/rtb/ready_to_buy_service.ts', import.meta.url), 'utf8')
    .replace(/\r\n/g, '\n').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');

  it('the text-file writer no longer exists', () => {
    expect(svc.logSqeRejection).toBeUndefined();
    expect(code).not.toMatch(/sqe_rejections/);
    // Positive control: the same stripped source still names the surviving trace file, so an empty read cannot pass.
    expect(code).toMatch(/rtb_refresh_trace_/);
  });
  it('the SQE re-validation failure branch writes the B1 archive row', () => {
    const at = code.indexOf('[11.0E][SQE_REVALIDATION_FAIL]');
    expect(at).toBeGreaterThan(-1);
    const branch = code.slice(at, at + 2500);
    expect(branch).toMatch(/captureArchivedRefusal\(\{\s*site: 'B1',\s*signalId: signal\.signalId,/);
    expect(branch).toMatch(/rejectStage: 'rtb_revalidate'/);
  });
});

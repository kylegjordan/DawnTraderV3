import { spawn } from 'child_process';
import { EventEmitter } from 'node:events';
import { PassThrough } from 'node:stream';
import { describe, expect, it, vi } from 'vitest';
import { DtSqlClient, type DtSqlTransport } from '../../scripts/w20c/dt-sql-client';
import { sshTransport } from '../../scripts/w20c/extract';
import { boundReadStart } from '../../scripts/w20c/regime-ab-707-read';

vi.mock('child_process', async (original) => ({
  ...await original<typeof import('child_process')>(),
  spawn: vi.fn(() => { throw new Error('unexpected SSH process in the offline fixture'); }),
}));

const from = Date.parse('2027-01-07T03:20:00Z');
const before = Date.parse('2027-01-07T05:00:00Z');
const ok = { code: 0, stdout: 'symbol\nTSM/USD\n', stderr: '' };

function fixture(start: number, { statusMs = 0, prepareSqlMs = 0, queryMs = 0, busy = false, locked = false } = {}) {
  let clock = start;
  let queryCount = 0;
  const calls: Array<[string, number]> = [];
  const makeTransport = (beforeDispatch: (kind: 'status' | 'sql') => void): DtSqlTransport => ({
    async run([arg], stdin) {
      if (arg === '--status') {
        beforeDispatch('status');
        calls.push([arg, clock]);
        expect(stdin).toBeNull();
        clock += statusMs;
        return locked ? { code: 4, stdout: 'LOCKED', stderr: '' } : { ...ok, stdout: 'OK — not locked' };
      }
      clock += prepareSqlMs;
      beforeDispatch('sql');
      calls.push([arg, clock]);
      expect(arg).toBe('--csv');
      expect(stdin).toBe('select 1');
      queryCount++;
      clock += queryMs;
      return busy && queryCount === 1 ? { code: 5, stdout: '', stderr: 'BUSY' } : ok;
    },
    async sleep(ms) { clock += ms; },
  });
  const startGate = boundReadStart(makeTransport, from, before, () => clock);
  const client = new DtSqlClient(startGate.transport, { maxQueryCalls: 3, busyRetries: 1, busyWaitMs: 1 });
  return { calls, receipt: startGate.receipt, query: () => client.queryCsv('symbols', 'select 1') };
}

describe('#707 registered first query interval', () => {
  it.each([from - 1, before, before + 1])('slips before issuing status outside the interval (%d)', async (now) => {
    const read = fixture(now);
    await expect(read.query()).rejects.toThrow(/SLIPPED/);
    expect(read.calls).toEqual([]);
    expect(read.receipt.firstSuccessfulDispatchAtMs).toBeNull();
  });

  it('includes the first instant', async () => {
    const read = fixture(from);
    await expect(read.query()).resolves.toBe(ok.stdout);
    expect(read.calls).toEqual([['--status', from], ['--csv', from]]);
    expect(read.receipt.firstSuccessfulDispatchAtMs).toBe(from);
  });

  it('slips when a clean precheck returns at the cutoff', async () => {
    const read = fixture(before - 1, { statusMs: 1 });
    await expect(read.query()).rejects.toThrow(/SLIPPED/);
    expect(read.calls).toEqual([['--status', before - 1]]);
    expect(read.receipt.attempts).toEqual([]);
  });

  it('slips when setting up the SQL transport crosses the cutoff', async () => {
    const read = fixture(before - 1, { prepareSqlMs: 1 });
    await expect(read.query()).rejects.toThrow(/SLIPPED/);
    expect(read.calls).toEqual([['--status', before - 1]]);
    expect(read.receipt.attempts).toEqual([]);
  });

  it('closes a spawned SQL channel empty and waits for its normal terminal outcome', async () => {
    const slipped = new Error('fixture: cutoff crossed during SSH spawn');
    const child = Object.assign(new EventEmitter(), {
      stdout: new PassThrough(),
      stderr: new PassThrough(),
      stdin: { end: vi.fn() },
      kill: vi.fn(),
    });
    let clock = before - 1;
    vi.mocked(spawn).mockImplementationOnce(() => {
      clock = before;
      return child as unknown as ReturnType<typeof spawn>;
    });
    const beforeDispatch = vi.fn(() => { if (clock >= before) throw slipped; });
    const transport = sshTransport('fixture', beforeDispatch);

    const request = transport.run(['--csv'], 'select 1');
    expect(beforeDispatch).toHaveBeenCalledExactlyOnceWith('sql');
    expect(child.stdin.end).toHaveBeenCalledExactlyOnceWith();
    expect(child.kill).not.toHaveBeenCalled();
    const terminal = expect(request).rejects.toBe(slipped);
    child.emit('close', 2);
    await terminal;
  });

  it('reports the lock if the precheck refuses at the cutoff', async () => {
    const read = fixture(before - 1, { statusMs: 1, locked: true });
    await expect(read.query()).rejects.toThrow(/not clean.*LOCKED/);
    expect(read.calls).toEqual([['--status', before - 1]]);
    expect(read.receipt.attempts).toEqual([]);
  });

  it('keeps the first BUSY attempt pending and refuses a retry at the cutoff', async () => {
    const read = fixture(before - 1, { busy: true });
    await expect(read.query()).rejects.toThrow(/SLIPPED/);
    expect(read.calls).toEqual([['--status', before - 1], ['--csv', before - 1]]);
    expect(read.receipt.attempts).toEqual([{ dispatchedAtMs: before - 1, exit: 5 }]);
    expect(read.receipt.firstSuccessfulDispatchAtMs).toBeNull();
  });

  it('permits a retry that still fits and records the successful dispatch', async () => {
    const read = fixture(before - 2, { busy: true });
    await expect(read.query()).resolves.toBe(ok.stdout);
    expect(read.calls).toEqual([['--status', before - 2], ['--csv', before - 2], ['--status', before - 1], ['--csv', before - 1]]);
    expect(read.receipt.attempts).toEqual([
      { dispatchedAtMs: before - 2, exit: 5 }, { dispatchedAtMs: before - 1, exit: 0 },
    ]);
    expect(read.receipt.firstSuccessfulDispatchAtMs).toBe(before - 1);
  });

  it('lets the timely first query finish and later queries run past the launch cutoff', async () => {
    const read = fixture(before - 1, { queryMs: 1 });
    await expect(read.query()).resolves.toBe(ok.stdout);
    await expect(read.query()).resolves.toBe(ok.stdout);
    expect(read.calls).toEqual([['--status', before - 1], ['--csv', before - 1], ['--status', before], ['--csv', before]]);
    expect(read.receipt.firstSuccessfulDispatchAtMs).toBe(before - 1);
  });
});

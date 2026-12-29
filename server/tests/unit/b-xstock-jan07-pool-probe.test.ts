import { execFileSync } from 'node:child_process';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POOL_CHECK_PY, sshPoolCheck } from '../../scripts/w20c/extract';

vi.mock('node:child_process', async (importOriginal) => ({
  ...await importOriginal<typeof import('node:child_process')>(),
  execFileSync: vi.fn(),
}));

const now = Date.parse('2027-01-07T04:59:30Z');
const deadline = Date.parse('2027-01-07T05:00:00Z');
const quietPool = 'POOL-FAMILY 3\nEND\n';
const ssh = vi.mocked(execFileSync);

describe('#707 launcher-only alert-file probe deadline', () => {
  beforeEach(() => {
    vi.spyOn(Date, 'now').mockReturnValue(now);
    ssh.mockReset();
  });

  afterEach(() => vi.restoreAllMocks());

  function probe(before = deadline) {
    return sshPoolCheck('fixture', /table_name/, 300_000, before)(now, true);
  }

  it('uses the exact end time on both sides and accepts a complete quiet receipt', async () => {
    ssh.mockReturnValue(quietPool);
    await expect(probe()).resolves.toBeNull();
    expect(ssh).toHaveBeenCalledExactlyOnceWith(
      'ssh', ['-o', 'BatchMode=yes', 'fixture', 'python3', '-', new Date(now).toISOString(), String(deadline)],
      { encoding: 'utf8', timeout: 30_000, killSignal: 'SIGKILL', input: expect.stringContaining(POOL_CHECK_PY) },
    );
    const options = ssh.mock.calls[0][2];
    expect(options).toMatchObject({ input: expect.stringMatching(/signal\.setitimer[\s\S]+open\('\/var\/log\/dawntrader\/system-alerts\.jsonl'\)/) });
  });

  it('keeps a live contention receipt distinct from a timeout', async () => {
    const last = new Date(now).toISOString();
    const row = { id: '1', key: 'db-pool-wait:main', state: 'active', started: last, last };
    ssh.mockReturnValue(`POOL-FAMILY 3\nROW ${JSON.stringify(row)}\nEND\n`);
    await expect(probe()).resolves.toMatch(/^a pool alert is active, so the run does not start:/);
  });

  it.each([deadline, deadline + 1])('refuses a green reply at or after the cutoff (%d)', async (finishedAt) => {
    ssh.mockImplementation(() => {
      vi.mocked(Date.now).mockReturnValue(finishedAt);
      return quietPool;
    });
    await expect(probe()).resolves.toMatch(/completed at or after the deadline/);
  });

  it.each([now, Number.NaN])('does not call SSH once the budget is unusable (%d)', async (unusable) => {
    await expect(probe(unusable)).resolves.toMatch(/deadline is invalid or elapsed/);
    expect(ssh).not.toHaveBeenCalled();
  });

  it('refuses a killed probe regardless of partial output', async () => {
    ssh.mockImplementation(() => {
      throw Object.assign(new Error('spawnSync ssh ETIMEDOUT'), { stdout: quietPool });
    });
    await expect(probe()).resolves.toMatch(/^the pool check could not run: .*ETIMEDOUT/);
  });

  it('preserves the original executable, input and options with no launcher deadline', async () => {
    ssh.mockReturnValue(quietPool);
    await expect(sshPoolCheck('fixture')(now, true)).resolves.toBeNull();
    expect(ssh).toHaveBeenCalledExactlyOnceWith(
      'ssh', ['-o', 'BatchMode=yes', 'fixture', 'python3', '-', new Date(now).toISOString()],
      { input: POOL_CHECK_PY, encoding: 'utf8' },
    );
  });

  it('keeps an unreadable history time in the original refusal path', async () => {
    await expect(sshPoolCheck('fixture')(Number.NaN, true)).resolves.toMatch(/^the pool check could not run:/);
    expect(ssh).not.toHaveBeenCalled();
  });

  it.skipIf(process.platform !== 'linux')('runs the actual remote Python timer against an offline fixture', async () => {
    ssh.mockReturnValue(quietPool);
    await probe();
    const input = String(ssh.mock.calls[0][2]?.input);
    const fixture = input.replace(POOL_CHECK_PY, `
if sys.argv[3] == 'stall':
    time.sleep(5)
print('POOL-FAMILY 3')
print('END')
`);
    expect(fixture).not.toBe(input);
    const { spawnSync } = await vi.importActual<typeof import('node:child_process')>('node:child_process');
    const run = (deadlineOffsetMs: number, behavior: 'clear' | 'stall') => spawnSync(
      'python3', ['-', new Date(now).toISOString(), String(new Date().getTime() + deadlineOffsetMs), behavior],
      { input: fixture, encoding: 'utf8', timeout: 2_500 },
    );
    expect(run(1_500, 'clear')).toMatchObject({ status: 0, signal: null, stdout: quietPool });
    expect(run(-1_000, 'clear')).toMatchObject({ status: 1, signal: null, stdout: '', stderr: 'pool probe deadline elapsed\n' });
    expect(run(1_000, 'stall')).toMatchObject({ status: null, signal: 'SIGALRM', stdout: '' });
  });
});

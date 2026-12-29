import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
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
const ALERT_FILE_OPEN = "open('/var/log/dawntrader/system-alerts.jsonl')";

function replaceFixtureAnchor(source: string, anchor: string, replacement: string): string {
  expect(source.split(anchor)).toHaveLength(2);
  return source.replace(anchor, () => replacement);
}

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

  it('does not clear if local receipt evaluation crosses the cutoff', async () => {
    ssh.mockImplementation(() => {
      vi.mocked(Date.now).mockReturnValueOnce(deadline - 1).mockReturnValue(deadline);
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

  it.each([
    ['Python body', POOL_CHECK_PY],
    ['alert-file opener', ALERT_FILE_OPEN],
  ])('requires exactly one %s to build a fixture', (_name, anchor) => {
    expect(replaceFixtureAnchor(`before${anchor}after`, anchor, '$&')).toBe('before$&after');
    expect(() => replaceFixtureAnchor('', anchor, '$&')).toThrow();
    expect(() => replaceFixtureAnchor(`${anchor}\n${anchor}`, anchor, '$&')).toThrow();
  });

  it.skipIf(process.platform !== 'linux')('runs the actual remote Python timer against an offline fixture', async () => {
    ssh.mockReturnValue(quietPool);
    await probe();
    const input = String(ssh.mock.calls[0][2]?.input);
    const fixture = replaceFixtureAnchor(input, POOL_CHECK_PY, `
if sys.argv[3] == 'stall':
    time.sleep(5)
print('POOL-FAMILY 3')
print('END')
`);
    const { spawnSync } = await vi.importActual<typeof import('node:child_process')>('node:child_process');
    const run = (deadlineOffsetMs: number, behavior: 'clear' | 'stall') => spawnSync(
      'python3', ['-', new Date(now).toISOString(), String(new Date().getTime() + deadlineOffsetMs), behavior],
      { input: fixture, encoding: 'utf8', timeout: 2_500 },
    );
    expect(run(1_500, 'clear')).toMatchObject({ status: 0, signal: null, stdout: quietPool });
    expect(run(-1_000, 'clear')).toMatchObject({ status: 1, signal: null, stdout: '', stderr: 'pool probe deadline elapsed\n' });
    expect(run(1_000, 'stall')).toMatchObject({ status: null, signal: 'SIGALRM', stdout: '' });
  });

  it.skipIf(process.platform !== 'linux')('does not turn an unreadable active record into a quiet pool', async () => {
    ssh.mockReturnValue(quietPool);
    await probe();
    const input = String(ssh.mock.calls[0][2]?.input);
    const resolved = { id: '1', dedupe_key: 'db-pool-wait:main', state: 'resolved', created_at: '2026-12-20T18:00:00Z' };
    const active = { id: '2', dedupe_key: 'db-pool-wait:main', state: 'active', created_at: new Date(now).toISOString() };
    const cutoff = String(new Date().getTime() + 10_000);
    const { spawnSync } = await vi.importActual<typeof import('node:child_process')>('node:child_process');
    const run = (end: string, source: string, extra: string[]) => {
      const log = `${JSON.stringify(resolved)}\n${end}\n`;
      const fixture = 'import io\n' + replaceFixtureAnchor(
        source, ALERT_FILE_OPEN, `io.StringIO(${JSON.stringify(log)})`,
      );
      return spawnSync('python3', ['-', new Date(now).toISOString(), ...extra], { input: fixture, encoding: 'utf8', timeout: 2_500 });
    };
    expect(run(JSON.stringify(active), input, [cutoff])).toMatchObject({ status: 0, stdout: expect.stringMatching(/^POOL-FAMILY 2\nROW .*"state": "active"/) });
    expect(run(JSON.stringify(active).slice(0, -1), input, [cutoff])).toMatchObject({ status: 1, stdout: '', stderr: 'unreadable alert record at line 2\n' });
    expect(run(JSON.stringify(active).slice(0, -1), POOL_CHECK_PY, [])).toMatchObject({ status: 0, stdout: 'POOL-FAMILY 1\nEND\n' });
  });

  it.skipIf(process.platform !== 'linux')('requires pool alert IDs before counting or merging records', async () => {
    ssh.mockReturnValue(quietPool);
    await probe();
    const source = String(ssh.mock.calls[0][2]?.input);
    const resolved = { dedupe_key: 'db-pool-wait:main', state: 'resolved', created_at: '2026-12-20T18:00:00Z' };
    const active = { dedupe_key: 'db-pool-wait:main', state: 'active', created_at: new Date(now).toISOString() };
    const { spawnSync } = await vi.importActual<typeof import('node:child_process')>('node:child_process');
    const read = (rows: Record<string, unknown>[], bounded: boolean) => {
      const log = rows.map((row) => JSON.stringify(row)).join('\n') + '\n';
      const fixture = 'import io\n' + replaceFixtureAnchor(
        bounded ? source : POOL_CHECK_PY, ALERT_FILE_OPEN, `io.StringIO(${JSON.stringify(log)})`,
      );
      const args = ['-', new Date(now).toISOString()];
      if (bounded) args.push(String(new Date().getTime() + 10_000));
      return spawnSync('python3', args, { input: fixture, encoding: 'utf8', timeout: 2_500 });
    };
    const quiet = { id: 'quiet', ...resolved };
    const clear = { status: 0, stdout: 'POOL-FAMILY 1\nEND\n', stderr: '' };
    const invalid = (line: number) => ({ status: 1, stdout: '', stderr: `invalid pool alert id at line ${line}\n` });
    expect(read([quiet, { dedupe_key: 'unrelated' }], true)).toMatchObject(clear);
    expect(read([quiet, { id: 'live', ...active }], true)).toMatchObject({
      status: 0, stdout: expect.stringMatching(/^POOL-FAMILY 2\nROW .*"state": "active"/),
    });
    expect(read([resolved], true)).toMatchObject(invalid(1));
    expect(read([active, resolved], true)).toMatchObject(invalid(1));
    expect(read([quiet, { id: '  ', ...active }], true)).toMatchObject(invalid(2));
    expect(read([quiet, { id: 7, ...active }], true)).toMatchObject(invalid(2));
    expect(read([resolved], false)).toMatchObject(clear);
    expect(read([active, resolved], false)).toMatchObject(clear);
  });

  const go = '2027-01-07T03:20:00Z POOL OK (no live contention)';
  it.skipIf(process.platform !== 'linux').each([
    ['valid receipt', 0, go, '1000\n1001\n1002', 0, true],
    ['failed process with green text', 9, go, '1000\n1001\n1002', 9, false],
    ['partial receipt', 0, 'POOL-FAMILY 3', '1000\n1001\n1002', 1, false],
    ['stalled probe', 3, '2027-01-07T03:20:00Z POOL HOLD: the pool check could not run', '1000\n1001', 3, false],
    ['pool returns at cutoff', 0, go, '6999\n7000', 75, false],
    ['cutoff between clearance and dispatch', 0, go, '6998\n6999\n7000', 75, false],
  ])('runs the exact shell dispatch chain for %s', async (_label, probeExit, probeOutput, clocks, exit, dispatched) => {
    const shell = `
source server/scripts/w20c/runner/jan07-binding-gates.sh
printf '%s\\n' "$FIXTURE_CLOCKS" > "$FIXTURE/clocks"
utc_seconds() {
  local now
  IFS= read -r now < "$FIXTURE/clocks" || return 1
  sed '1d' "$FIXTURE/clocks" > "$FIXTURE/next"
  mv "$FIXTURE/next" "$FIXTURE/clocks"
  printf '%s\\n' "$now"
}
node() {
  test "$*" = '--import tsx server/scripts/w20c/runner/pool-check.ts --before-epoch-ms 7000000' || return 74
  printf '%s\\n' "$FIXTURE_PROBE_OUTPUT"
  return "$FIXTURE_PROBE_EXIT"
}
wait_five_minutes() { return 73; }
preflight_binding_identity() { return 0; }
collect_binding_read() { mkdir -- "$1"; }
verify_binding_read() { printf '{}\\n'; }
run_binding_engine() { return 0; }
verify_binding_results() { printf '{}\\n'; }
run_binding_pipeline "$FIXTURE/custody" 1000 7000 yes
`;
    const { spawnSync } = await vi.importActual<typeof import('node:child_process')>('node:child_process');
    const scratch = mkdtempSync(join(tmpdir(), 'jan07-pool-'));
    try {
      const result = spawnSync('bash', ['--noprofile', '--norc', '-c', shell], {
        env: { ...process.env, FIXTURE: scratch, FIXTURE_CLOCKS: clocks, FIXTURE_PROBE_OUTPUT: probeOutput, FIXTURE_PROBE_EXIT: String(probeExit) },
        encoding: 'utf8', timeout: 2_500,
      });
      expect(result.status, result.stderr).toBe(exit);
      expect(existsSync(join(scratch, 'custody', 'read'))).toBe(dispatched);
      expect(existsSync(join(scratch, 'custody', 'result-receipt.json'))).toBe(dispatched);
    } finally {
      rmSync(scratch, { recursive: true, force: true });
    }
  });
});

import { spawn, type ChildProcess } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { copyFile, mkdir, mkdtemp, readFile, readlink, rm, symlink, utimes, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { withAlertFileLock } from '../../services/system-alert-file-lock.mjs';

const lockModule = new URL('../../services/system-alert-file-lock.mjs', import.meta.url).href;
const reaper = fileURLToPath(new URL('../../scripts/reap-system-alert-lock.mjs', import.meta.url));
const linux = process.platform === 'linux';
let scratch: string;
let ledger: string;
let lock: string;
let children: ChildProcess[];

beforeEach(async () => {
  scratch = await mkdtemp(join(tmpdir(), 'dt-alert-lock-'));
  ledger = join(scratch, 'alerts.jsonl');
  lock = `${ledger}.lock`;
  children = [];
});

afterEach(async () => {
  await Promise.all(children.map(async (child) => {
    if (child.exitCode === null && child.signalCode === null) {
      const exit = once(child, 'exit');
      child.kill('SIGKILL');
      await exit;
    }
  }));
  await rm(scratch, { recursive: true, force: true });
});

function start(executable: string, args: string[], cwd?: string): ChildProcess {
  const child = spawn(executable, args, { cwd, stdio: ['ignore', 'inherit', 'inherit', 'ipc'] });
  children.push(child);
  return child;
}

async function hold() {
  const holder = start(process.execPath, ['--input-type=module', '-e', `
    import { withAlertFileLock } from ${JSON.stringify(lockModule)};
    await withAlertFileLock(process.argv[1], async () => {
      process.send('locked');
      await new Promise(resolve => process.once('message', resolve));
    });
    process.disconnect();
  `, ledger]);
  expect((await once(holder, 'message'))[0]).toBe('locked');
  return holder;
}

async function ageOwner() {
  const aged = Date.now() / 1000 - 31;
  await utimes(lock, aged, aged);
}

// B-TOKEN-WATCH-FOLLOWUP-MEMORY row 5 item B. Runs one writer in a child whose
// execFile is wrapped, so the reaper spawns it makes can be counted.
const countSpawns = `
  import cp from 'node:child_process';
  import { syncBuiltinESMExports } from 'node:module';
  import { promisify } from 'node:util';
  const original = cp.execFile;
  globalThis.spawns = 0;
  function counted(...args) { globalThis.spawns++; return original(...args); }
  counted[promisify.custom] = (...args) => { globalThis.spawns++; return original[promisify.custom](...args); };
  cp.execFile = counted;
  syncBuiltinESMExports();
`;

async function countedWriter(): Promise<{ result: string; spawns: number; ms: number }> {
  const writer = start(process.execPath, [
    '--import', `data:text/javascript,${encodeURIComponent(countSpawns)}`,
    '--input-type=module', '-e', `
      import { withAlertFileLock } from ${JSON.stringify(lockModule)};
      const started = performance.now();
      let result;
      try {
        result = await withAlertFileLock(process.argv[1], () => 'acquired');
      } catch (error) {
        result = error.message;
      }
      process.send({ result, spawns: globalThis.spawns, ms: performance.now() - started });
      process.disconnect();
    `, ledger]);
  return (await once(writer, 'message'))[0];
}

async function killedOwner() {
  const holder = await hold();
  const exit = once(holder, 'exit');
  holder.kill('SIGKILL');
  expect(await exit).toEqual([null, 'SIGKILL']);
}

async function localIdentity() {
  const stat = await readFile('/proc/self/stat', 'utf8');
  return {
    namespace: await readlink('/proc/self/ns/pid'),
    bootId: (await readFile('/proc/sys/kernel/random/boot_id', 'utf8')).trim(),
    startTicks: stat.slice(stat.lastIndexOf(') ') + 2).split(' ')[19],
  };
}

describe('system alert file lock', () => {
  it('serializes two writers and releases the token after a failed operation', async () => {
    const holder = await hold();
    const owner = JSON.parse(await readFile(lock, 'utf8'));
    expect(owner.pid).toBe(holder.pid);
    const expected = new Error('failed operation');
    let entered = false;
    const writer = withAlertFileLock(ledger, async () => {
      entered = true;
      const token = JSON.parse(await readFile(lock, 'utf8'));
      expect(token.token).not.toBe(owner.token);
      throw expected;
    });
    expect(entered).toBe(false);
    holder.send('release');
    await expect(writer).rejects.toBe(expected);
    await expect(readFile(lock)).rejects.toHaveProperty('code', 'ENOENT');
    await expect(withAlertFileLock(ledger, () => true)).resolves.toBe(true);
  });

  it.skipIf(!linux)('times out behind an aged live owner and lets two writers outlive a dead owner', async () => {
    const holder = await hold();
    const original = await readFile(lock, 'utf8');
    await ageOwner();
    await expect(withAlertFileLock(ledger, () => assertNotEntered())).rejects.toThrow('5000ms');
    expect(await readFile(lock, 'utf8')).toBe(original);

    const exit = once(holder, 'exit');
    holder.kill('SIGKILL');
    expect(await exit).toEqual([null, 'SIGKILL']);

    const order: string[] = [];
    const write = (name: string) => withAlertFileLock(ledger, async () => {
      order.push(`enter ${name}`);
      await new Promise(resolve => setTimeout(resolve, 40));
      order.push(`exit ${name}`);
    });
    await Promise.all([write('a'), write('b')]);
    expect([['enter a', 'exit a', 'enter b', 'exit b'], ['enter b', 'exit b', 'enter a', 'exit a']]).toContainEqual(order);
    await expect(readFile(lock)).rejects.toHaveProperty('code', 'ENOENT');
  }, 15_000);

  it.skipIf(!linux).each(['esm', 'cjs'] as const)('finds the reaper in the installed %s layout outside the current directory', async format => {
    const bundle = join(scratch, 'installed', format === 'esm' ? 'dist/index.mjs' : 'dispatcher.cjs');
    for (const [source, relativePath] of [
      [fileURLToPath(lockModule), 'server/services/system-alert-file-lock.mjs'],
      [reaper, 'server/scripts/reap-system-alert-lock.mjs'],
    ]) {
      const target = join(scratch, 'installed', relativePath);
      await mkdir(dirname(target), { recursive: true });
      await copyFile(source, target);
    }
    await build({
      stdin: {
        resolveDir: dirname(fileURLToPath(lockModule)),
        contents: `import { withAlertFileLock } from './system-alert-file-lock.mjs';
          withAlertFileLock(process.argv[2], () => process.send('acquired')).then(() => process.disconnect());`,
      },
      bundle: true, platform: 'node', format, outfile: bundle,
      // A standalone CJS dispatcher anchors to its own __dirname.
      logOverride: { 'empty-import-meta': 'silent' },
    });
    const holder = await hold();
    const exit = once(holder, 'exit');
    holder.kill('SIGKILL');
    expect(await exit).toEqual([null, 'SIGKILL']);
    await ageOwner();

    const writer = start(process.execPath, [bundle, ledger], scratch);
    const messages: string[] = [];
    writer.on('message', message => messages.push(String(message)));
    expect(await once(writer, 'exit')).toEqual([0, null]);
    expect(messages).toEqual(['acquired']);
    await expect(readFile(lock)).rejects.toHaveProperty('code', 'ENOENT');
  }, 10_000);

  it.skipIf(!linux).each([true, false])('protects a successor only with the final token comparison (check=%s)', async check => {
    const holder = await hold();
    const pidStatPath = `/proc/${holder.pid}/stat`;
    await ageOwner();
    const preload = `
      import fs from 'node:fs/promises';
      import { syncBuiltinESMExports } from 'node:module';
      const read = fs.readFile;
      fs.readFile = async (path, ...args) => {
        if (path === ${JSON.stringify(pidStatPath)}) {
          process.send('checking old owner');
          await new Promise(resolve => process.once('message', resolve));
          process.disconnect();
        }
        return read(path, ...args);
      };
      syncBuiltinESMExports();
    `;
    let command = [reaper, lock];
    if (!check) {
      const source = await readFile(new URL(lockModule), 'utf8');
      const comparison = "if (await readFile(lockPath, 'utf8') === deadToken) await unlink(lockPath);";
      expect(source.split(comparison)).toHaveLength(2);
      const mutant = join(scratch, 'reaper-without-final-check.mjs');
      await writeFile(mutant, source.replace(comparison, 'await unlink(lockPath);'));
      command = ['--input-type=module', '-e',
        `import { reapDeadAlertFileLockUnderGuard } from ${JSON.stringify(pathToFileURL(mutant).href)}; await reapDeadAlertFileLockUnderGuard(process.argv[1]);`, lock];
    }
    const reclaimer = start('/usr/bin/flock', [
      '--nonblock', '--no-fork', `${lock}.reap`, process.execPath,
      '--import', `data:text/javascript,${encodeURIComponent(preload)}`, ...command,
    ]);
    expect((await once(reclaimer, 'message'))[0]).toBe('checking old owner');
    const holderExit = once(holder, 'exit');
    holder.send('release');
    expect(await holderExit).toEqual([0, null]);

    const successor = await hold();
    const token = await readFile(lock, 'utf8');
    expect(JSON.parse(token).pid).toBe(successor.pid);
    const reclaimerExit = once(reclaimer, 'exit');
    reclaimer.send('continue');
    expect(await reclaimerExit).toEqual([0, null]);
    if (check) expect(await readFile(lock, 'utf8')).toBe(token);
    else await expect(readFile(lock)).rejects.toHaveProperty('code', 'ENOENT');

    const successorExit = once(successor, 'exit');
    successor.send('release');
    expect(await successorExit).toEqual([0, null]);
    await expect(readFile(lock)).rejects.toHaveProperty('code', 'ENOENT');
  });

  // The pager case: an OnFailure unit starts milliseconds after its minter dies,
  // so the lock it meets is seconds old, never 30.
  it.skipIf(!linux)('acquires at once behind a freshly killed owner, with one reaper spawn', async () => {
    await killedOwner();
    const { result, spawns, ms } = await countedWriter();
    expect(result).toBe('acquired');
    expect(spawns).toBe(1);
    expect(ms).toBeLessThan(2_000);
    await expect(readFile(lock)).rejects.toHaveProperty('code', 'ENOENT');
  }, 10_000);

  it.skipIf(!linux)('spawns the reaper once when its guard is held elsewhere, then times out', async () => {
    await killedOwner();
    const original = await readFile(lock, 'utf8');
    const guard = spawn('/usr/bin/flock', ['--no-fork', `${lock}.reap`, '/bin/sh', '-c', 'echo held; exec sleep 30'],
      { stdio: ['ignore', 'pipe', 'inherit'] });
    children.push(guard);
    expect(String((await once(guard.stdout!, 'data'))[0]).trim()).toBe('held');
    const { result, spawns } = await countedWriter();
    expect(result).toContain('5000ms');
    expect(spawns).toBe(1);
    expect(await readFile(lock, 'utf8')).toBe(original);
  }, 15_000);

  it.skipIf(!linux)('never reclaims an owner from another PID namespace, however old', async () => {
    const { bootId, startTicks } = await localIdentity();
    const foreign = JSON.stringify({ token: randomUUID(), pid: 2_147_483_000, bootId, namespace: 'pid:[1]', startTicks });
    await writeFile(lock, foreign);
    await ageOwner();
    const { result, spawns } = await countedWriter();
    expect(result).toContain('5000ms');
    expect(spawns).toBe(0);
    expect(await readFile(lock, 'utf8')).toBe(foreign);
  }, 15_000);

  // The pager of last resort must not lose its alert because the reaper itself
  // could not run: that degrades to the ordinary timeout, never a throw.
  it.skipIf(!linux)('times out rather than throwing when the reaper cannot run', async () => {
    await killedOwner();
    const original = await readFile(lock, 'utf8');
    // flock cannot open its guard through a dangling symlink (an exit other than 75).
    await symlink(join(scratch, 'missing', 'guard'), `${lock}.reap`);
    const { result, spawns } = await countedWriter();
    expect(result).toContain('5000ms');
    expect(spawns).toBe(1);
    expect(await readFile(lock, 'utf8')).toBe(original);
  }, 15_000);

  // A lock with no parseable owner carries no liveness, so age is its only
  // test, even when the pid it names is alive (here, this test runner). That
  // steal is deliberate; a PARSEABLE live owner is never taken (the aged-live
  // case above).
  it.skipIf(!linux).each([
    ['an owner whose start ticks do not parse', 'ticks', 2_147_483_000],
    ['a legacy pid-and-time lock', 'legacy', 2_147_483_000],
    ['an unparseable owner whose pid is alive', 'ticks', process.pid],
    ['a legacy lock whose pid is alive', 'legacy', process.pid],
  ] as const)('reclaims %s only once it is 30 s old', async (_label, kind, pid) => {
    const { bootId, namespace } = await localIdentity();
    const body = kind === 'ticks'
      ? JSON.stringify({ token: randomUUID(), pid, bootId, namespace, startTicks: 'unknown' })
      : `${pid}\n${new Date().toISOString()}\n`;
    await writeFile(lock, body);
    const fresh = await countedWriter();
    expect(fresh.result).toContain('5000ms');
    expect(fresh.spawns).toBe(0);
    expect(await readFile(lock, 'utf8')).toBe(body);

    await ageOwner();
    const aged = await countedWriter();
    expect(aged.result).toBe('acquired');
    expect(aged.spawns).toBe(1);
    await expect(readFile(lock)).rejects.toHaveProperty('code', 'ENOENT');
  }, 20_000);

  // The old O_EXCL writer dying between create and write (or a hand-made
  // file) leaves an empty lock; this module never publishes one. Its
  // body is '', which is falsy, so a truthiness check would never reclaim it.
  it.skipIf(!linux)('reclaims an empty lock only once it is 30 s old', async () => {
    await writeFile(lock, '');
    const fresh = await countedWriter();
    expect(fresh.result).toContain('5000ms');
    expect(fresh.spawns).toBe(0);
    expect(await readFile(lock, 'utf8')).toBe('');

    await ageOwner();
    const aged = await countedWriter();
    expect(aged.result).toBe('acquired');
    expect(aged.spawns).toBe(1);
    await expect(readFile(lock)).rejects.toHaveProperty('code', 'ENOENT');
  }, 20_000);
});

function assertNotEntered(): never {
  throw new Error('entered while live owner held the lock');
}

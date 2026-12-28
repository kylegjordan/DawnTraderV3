import { randomUUID } from 'node:crypto';
import { constants, readFileSync } from 'node:fs';
import { link, lstat, open, rename, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { buildSha as processBuildSha } from '../../core/process-identity.js';
import { Obj5ReconnectRecorder, sameObj5Boot, type Obj5Boot, type Obj5Grant } from './obj5-reconnect-recorder.js';


const State = '/var/lib/dt-pfc-obj5';
const UUID = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const REF = /^[a-f0-9]{40}$/;
const GrantBytes = 2_048;

function startupIdentity(): Obj5Boot | undefined {
  // B-MEASUREMENT-BUILD-STAMP P-4: the build define through its one reader (`process-identity.ts`).
  const build = processBuildSha;
  if (build === null || !REF.test(build)) return;
  const hostBoot = readFileSync('/proc/sys/kernel/random/boot_id', 'utf8').trim();
  const stat = readFileSync('/proc/self/stat', 'utf8');
  const startTicks = stat.slice(stat.lastIndexOf(') ') + 2).trim().split(/\s+/)[19];
  if (!UUID.test(hostBoot) || !/^\d+$/.test(startTicks)) return;
  return { build, hostBoot, pid: process.pid, startTicks };
}

function parseGrant(raw: string): Obj5Grant {
  const grant = JSON.parse(raw) as Obj5Grant;
  if (!grant || Object.keys(grant).sort().join(',') !== 'acceptUntilMs,build,endMs,hostBoot,id,pid,startMs,startTicks' ||
      typeof grant.id !== 'string' || !UUID.test(grant.id) || typeof grant.build !== 'string' || !REF.test(grant.build) ||
      typeof grant.hostBoot !== 'string' || !UUID.test(grant.hostBoot) || typeof grant.startTicks !== 'string' ||
      !/^\d+$/.test(grant.startTicks) || !Number.isSafeInteger(grant.pid) || grant.pid < 1 ||
      !Number.isSafeInteger(grant.startMs) || !Number.isSafeInteger(grant.endMs) || grant.startMs >= grant.endMs ||
      !Number.isSafeInteger(grant.acceptUntilMs) || grant.acceptUntilMs < grant.startMs || grant.acceptUntilMs > grant.endMs) {
    throw Error('invalid recorder grant');
  }
  return grant;
}

async function verifyDirectory(path: string, uid: number, mode: number, gid?: number): Promise<void> {
  const stat = await lstat(path);
  if (!stat.isDirectory() || stat.uid !== uid || (gid !== undefined && stat.gid !== gid) ||
      (stat.mode & 0o7777) !== mode) throw Error('invalid recorder directory');
}

async function atomicOutput(path: string, bytes: string, replace = false): Promise<void> {
  const temp = path + '.' + randomUUID() + '.tmp';
  await writeFile(temp, bytes, { flag: 'wx', mode: 0o600, flush: true });
  try {
    if (replace) await rename(temp, path);
    else await link(temp, path);
  } finally {
    await unlink(temp).catch(() => {});
  }
}

export function createObj5HostRecorder() {
  if (process.platform !== 'linux' || process.env.DT_PFC_OBJ5_RECONNECT_RECORDER !== '1') return;
  const uid = process.getuid?.();
  const gid = process.getgid?.();
  if (uid === undefined || uid === 0 || gid === undefined) return;
  let identity: Obj5Boot | undefined;
  try {
    identity = startupIdentity();
  } catch {
    return;
  }
  if (!identity) return;
  const boot = identity;
  const inbox = join(State, 'inbox');
  const output = join(State, 'output');
  const grantPath = join(inbox, 'grant.json');
  const verifyPaths = async () => {
    await verifyDirectory(State, 0, 0o710, gid);
    await verifyDirectory(inbox, 0, 0o750, gid);
    await verifyDirectory(output, uid, 0o700);
  };
  const recorder = new Obj5ReconnectRecorder(boot, (grant, bytes) => {
    void verifyPaths().then(() => atomicOutput(join(output, grant.id + '.jsonl'), bytes)).catch(() => {});
  });
  let polling = false;
  let handled: string | undefined;
  const poll = async (armState: () => { socket: object | null; generation: number; hasPaperOwner: boolean }) => {
    if (polling) return;
    polling = true;
    try {
      recorder.tick();
      await verifyPaths();
      const file = await open(grantPath, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
      let grant: Obj5Grant;
      try {
        const stat = await file.stat();
        if (!stat.isFile() || stat.uid !== 0 || stat.gid !== gid || (stat.mode & 0o7777) !== 0o640 ||
            stat.nlink !== 1 || stat.size < 1 || stat.size > GrantBytes) throw Error('untrusted recorder grant');
        const raw = Buffer.alloc(GrantBytes + 1);
        const { bytesRead } = await file.read(raw, 0, raw.length, 0);
        if (bytesRead !== stat.size) throw Error('recorder grant changed during read');
        grant = parseGrant(raw.subarray(0, bytesRead).toString('utf8'));
      } finally {
        await file.close();
      }
      const now = Date.now();
      if (handled === grant.id || !sameObj5Boot(grant, boot) || now < grant.startMs || now > grant.acceptUntilMs) return;
      const { socket, generation, hasPaperOwner } = armState();
      const acceptedAt = recorder.arm(grant, socket, generation, hasPaperOwner);
      if (acceptedAt === undefined) return;
      handled = grant.id;
      await atomicOutput(join(output, grant.id + '.armed.json'), JSON.stringify({ ...grant, generation, acceptedAt }));
    } catch (error) {
      if (handled || (error as NodeJS.ErrnoException).code !== 'ENOENT') recorder.localAction('host_grant_or_ack_failure');
    } finally {
      polling = false;
    }
  };

  return {
    recorder,
    start(armState: () => { socket: object | null; generation: number; hasPaperOwner: boolean }) {
      // Startup publishes only process identity. A private, verified grant provides the arm.
      void verifyPaths().then(() => atomicOutput(join(output, 'boot.json'), JSON.stringify(boot), true))
        .then(() => setInterval(() => { void poll(armState); }, 250).unref()).catch(() => {});
    },
  };
}

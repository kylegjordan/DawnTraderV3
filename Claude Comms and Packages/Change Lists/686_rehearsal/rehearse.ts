// #686 first-transition rehearsal, cases 2 and 3 (procedure §5). Off staging.
// Module under test: cb572666b:server/core/archival/predictive-weights-state.ts (blob dcbdc9bbd8…), copied verbatim.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import {
  readPredictiveWeights, withPredictiveWeightsWriter, PredictiveWeightsHeldError,
} from './server/core/archival/predictive-weights-state';

const HERE = process.cwd();
const BASE = path.resolve(HERE, '..', 'reh686_state');
const sha = (b: Buffer) => createHash('sha256').update(b).digest('hex');
const REGIMES = ['TREND_FRIENDLY_STABLE', 'HIGH_VOLATILITY_UNSTABLE', 'RANGE_BOUND_STABLE', 'IMPULSE_EXPANSION', 'STRUCTURAL_TRANSITION'];

function makeRoot(name: string): { root: string; pin: string; gen: string } {
  const root = path.join(BASE, name);
  rmSync(root, { recursive: true, force: true });
  mkdirSync(path.join(root, 'generations'), { recursive: true });
  const w: Record<string, unknown> = { _schema: 'predictive-weights/v1.1', _metadata: { version: 1, source: 'VTS', updatedAt: '2026-12-21T08:39:43.000Z' } };
  for (const r of REGIMES) w[r] = { momentum: 0.4, volatility: 0.3, trend: 0.3 };
  const bytes = Buffer.from(JSON.stringify(w, null, 2));
  const pin = sha(bytes);
  const gen = path.join(root, 'generations', `${pin}.json`);
  writeFileSync(gen, bytes);
  writeFileSync(path.join(root, 'current.json'), JSON.stringify({ sha256: pin, bytes: bytes.length, version: 1 }));
  return { root, pin, gen };
}

function treeHash(root: string): string {
  if (!existsSync(root)) return 'ABSENT';
  const h = createHash('sha256');
  const walk = (d: string) => {
    for (const e of readdirSync(d).sort()) {
      const p = path.join(d, e);
      h.update(path.relative(root, p));
      if (statSync(p).isDirectory()) { h.update('/'); walk(p); } else h.update(readFileSync(p));
    }
  };
  walk(root);
  return h.digest('hex').slice(0, 16);
}

function setEnv(env: Record<string, string | undefined>) {
  for (const k of ['PREDICTIVE_WEIGHTS_ROOT', 'PREDICTIVE_WEIGHTS_MODE', 'PREDICTIVE_WEIGHTS_PIN_SHA256']) delete process.env[k];
  for (const [k, v] of Object.entries(env)) if (v !== undefined) process.env[k] = v;
}

const results: string[] = [];
let failed = 0;
function record(id: string, expected: string, ok: boolean, got: string) {
  if (!ok) failed++;
  results.push(`| ${id} | ${expected} | ${got.replace(/\|/g, '/').slice(0, 140)} | ${ok ? 'PASS' : 'FAIL'} |`);
}
async function outcome<T>(f: () => T | Promise<T>): Promise<{ ok: true; v: T } | { ok: false; e: unknown }> {
  try { return { ok: true, v: await f() }; } catch (e) { return { ok: false, e }; }
}
const name = (e: unknown) => (e instanceof Error ? `${e.constructor.name}: ${e.message}` : String(e));

// The "v1 file" stands for the tracked server/data file the incumbent writes; the module never touches it.
const V1 = path.join(HERE, 'v1-standin.json');
writeFileSync(V1, '{"stand-in":"v1"}');
const v1Hash = () => sha(readFileSync(V1)).slice(0, 16);

async function main() {
  // ---- Positive control: active mode, same module, reads and takes the lock. Proves the harness can see a pass.
  {
    const s = makeRoot('control');
    setEnv({ PREDICTIVE_WEIGHTS_ROOT: s.root, PREDICTIVE_WEIGHTS_MODE: 'active' });
    const r = await outcome(() => readPredictiveWeights());
    record('C0a control: active read', 'returns held:false', r.ok && r.v.held === false, r.ok ? `held=${r.v.held} sha=${r.v.descriptor.sha256.slice(0, 12)}` : name(r.e));
    const w = await outcome(() => withPredictiveWeightsWriter(() => 'ran'));
    record('C0b control: active writer', 'callback runs, lock released', w.ok && w.v.outcome === 'ran' && w.v.lockReleased && !existsSync(path.join(s.root, 'writer.lock')),
      w.ok ? `outcome=${w.v.outcome} released=${w.v.lockReleased}` : name(w.e));
  }

  // ---- Case 2: D held, correct settings.
  {
    const s = makeRoot('case2');
    setEnv({ PREDICTIVE_WEIGHTS_ROOT: s.root, PREDICTIVE_WEIGHTS_MODE: 'held', PREDICTIVE_WEIGHTS_PIN_SHA256: s.pin });
    const before = treeHash(s.root), v1b = v1Hash();
    const r = await outcome(() => readPredictiveWeights());
    record('2a held read', 'returns held:true, pinned sha', r.ok && r.v.held === true && r.v.descriptor.sha256 === s.pin, r.ok ? `held=${r.v.held} sha=${r.v.descriptor.sha256.slice(0, 12)}` : name(r.e));
    let ran = false;
    const w = await outcome(() => withPredictiveWeightsWriter(() => { ran = true; return 1; }));
    record('2b held writer', 'PredictiveWeightsHeldError, no lock, callback not run', !w.ok && w.e instanceof PredictiveWeightsHeldError && !ran && !existsSync(path.join(s.root, 'writer.lock')),
      w.ok ? 'RETURNED' : `${name(w.e)}; lock=${existsSync(path.join(s.root, 'writer.lock'))}; ran=${ran}`);
    const a = await outcome(() => readPredictiveWeights({ requireActive: true }));
    record('2c archive read (requireActive)', 'PredictiveWeightsHeldError', !a.ok && a.e instanceof PredictiveWeightsHeldError, a.ok ? 'RETURNED' : name(a.e));
    record('2d unchanged', 'root and v1 unchanged', treeHash(s.root) === before && v1Hash() === v1b, `root ${before}->${treeHash(s.root)} v1 ${v1b}->${v1Hash()}`);
  }

  // ---- Case 3: failure injection, each alone. Expected for every row: read refuses, writer refuses, nothing published, root and v1 unchanged.
  type Inj = { id: string; prep: (s: ReturnType<typeof makeRoot>) => Record<string, string | undefined> };
  const inj: Inj[] = [
    { id: '3a root missing', prep: s => { rmSync(s.root, { recursive: true, force: true }); return { PREDICTIVE_WEIGHTS_ROOT: s.root, PREDICTIVE_WEIGHTS_MODE: 'held', PREDICTIVE_WEIGHTS_PIN_SHA256: s.pin }; } },
    { id: '3b root inside checkout', prep: s => {
      const inside = path.join(HERE, 'state-inside'); rmSync(inside, { recursive: true, force: true });
      mkdirSync(path.join(inside, 'generations'), { recursive: true });
      writeFileSync(path.join(inside, 'current.json'), readFileSync(path.join(s.root, 'current.json')));
      writeFileSync(path.join(inside, 'generations', path.basename(s.gen)), readFileSync(s.gen));
      return { PREDICTIVE_WEIGHTS_ROOT: inside, PREDICTIVE_WEIGHTS_MODE: 'held', PREDICTIVE_WEIGHTS_PIN_SHA256: s.pin }; } },
    { id: '3c mode missing', prep: s => ({ PREDICTIVE_WEIGHTS_ROOT: s.root, PREDICTIVE_WEIGHTS_PIN_SHA256: s.pin }) },
    { id: '3d pin malformed', prep: s => ({ PREDICTIVE_WEIGHTS_ROOT: s.root, PREDICTIVE_WEIGHTS_MODE: 'held', PREDICTIVE_WEIGHTS_PIN_SHA256: s.pin.slice(0, 63) + 'G' }) },
    { id: '3e pin differs from current.json', prep: s => ({ PREDICTIVE_WEIGHTS_ROOT: s.root, PREDICTIVE_WEIGHTS_MODE: 'held', PREDICTIVE_WEIGHTS_PIN_SHA256: 'a'.repeat(64) }) },
    { id: '3f generation bytes altered', prep: s => { const b = readFileSync(s.gen); b[b.length - 2] = b[b.length - 2] === 0x7d ? 0x20 : b[b.length - 2]; writeFileSync(s.gen, Buffer.concat([readFileSync(s.gen).subarray(0, -1), Buffer.from(' ')])); return { PREDICTIVE_WEIGHTS_ROOT: s.root, PREDICTIVE_WEIGHTS_MODE: 'held', PREDICTIVE_WEIGHTS_PIN_SHA256: s.pin }; } },
    { id: '3g generation missing', prep: s => { rmSync(s.gen); return { PREDICTIVE_WEIGHTS_ROOT: s.root, PREDICTIVE_WEIGHTS_MODE: 'held', PREDICTIVE_WEIGHTS_PIN_SHA256: s.pin }; } },
    // r3 (Langston C-2): the third refusal arm, predictive-weights-state.ts:111 — the configured root must be its own realpath.
    { id: '3h root is a symlink', prep: s => {
      const link = path.join(BASE, '3h-link'); rmSync(link, { force: true }); symlinkSync(s.root, link, 'dir');
      return { PREDICTIVE_WEIGHTS_ROOT: link, PREDICTIVE_WEIGHTS_MODE: 'held', PREDICTIVE_WEIGHTS_PIN_SHA256: s.pin }; } },
    { id: '3i symlinked parent component', prep: s => {
      const parentLink = path.join(BASE, '3i-parent'); rmSync(parentLink, { force: true }); symlinkSync(BASE, parentLink, 'dir');
      return { PREDICTIVE_WEIGHTS_ROOT: path.join(parentLink, path.basename(s.root)), PREDICTIVE_WEIGHTS_MODE: 'held', PREDICTIVE_WEIGHTS_PIN_SHA256: s.pin }; } },
  ];
  for (const c of inj) {
    const s = makeRoot(c.id.split(' ')[0]);
    const env = c.prep(s);
    const watched = c.id.startsWith('3h') || c.id.startsWith('3i') ? s.root : env.PREDICTIVE_WEIGHTS_ROOT!;
    setEnv(env);
    const before = treeHash(watched), v1b = v1Hash();
    const r = await outcome(() => readPredictiveWeights());
    let ran = false;
    const w = await outcome(() => withPredictiveWeightsWriter(() => { ran = true; return 1; }));
    const after = treeHash(watched);
    const ok = !r.ok && !w.ok && !ran && after === before && v1Hash() === v1b && !existsSync(path.join(watched, 'writer.lock'));
    record(c.id, 'read + writer refuse; root, v1 unchanged', ok,
      `read: ${r.ok ? 'RETURNED' : name(r.e)} · writer: ${w.ok ? 'RETURNED' : (w.e as Error).constructor.name} · root ${before}->${after}`);
  }
  rmSync(path.join(HERE, 'state-inside'), { recursive: true, force: true });
  for (const l of ['3h-link', '3i-parent']) rmSync(path.join(BASE, l), { force: true });

  console.log(`node ${process.version} · ${process.platform} · cwd ${HERE}`);
  console.log('| case | expected | got | result |\n|---|---|---|---|');
  console.log(results.join('\n'));
  console.log(`FAILED ${failed} of ${results.length}`);
  process.exitCode = failed ? 1 : 0;
}
main();

import { createHash } from 'node:crypto';
import { once } from 'node:events';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import type { Server } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import express from 'express';
import jwt from 'jsonwebtoken';
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import { CANONICAL_REGIMES } from '../../config/canonical-regime-strategy-map';

const { writeTransparency, fixtureFaults } = vi.hoisted(() => ({
  writeTransparency: vi.fn(async () => undefined),
  fixtureFaults: {
    failHistoryRename: false, failEventLogAppend: false, failLockRelease: false, failWeightStat: false, checksumCallsUntilFault: 0,
  },
}));
vi.mock('crypto', async original => {
  const actual = await original<typeof import('crypto')>();
  const createHash: typeof actual.createHash = (algorithm, options) => {
    if (algorithm === 'sha1' && fixtureFaults.checksumCallsUntilFault > 0) {
      fixtureFaults.checksumCallsUntilFault -= 1;
      if (fixtureFaults.checksumCallsUntilFault === 0) throw new Error('forced audit checksum failure');
    }
    return actual.createHash(algorithm, options);
  };
  return { ...actual, createHash, default: { ...actual, createHash } };
});
vi.mock('fs', async original => {
  const actual = await original<typeof import('fs')>();
  const renameSync: typeof actual.renameSync = (oldPath, newPath) => {
    if (fixtureFaults.failHistoryRename && newPath === 'logs/telemetry/recalibration_history.json') {
      fixtureFaults.failHistoryRename = false;
      throw new Error('forced history receipt loss');
    }
    return actual.renameSync(oldPath, newPath);
  };
  const appendFileSync: typeof actual.appendFileSync = (filename, data, options) => {
    if (fixtureFaults.failEventLogAppend && filename === 'logs/system_events.log') {
      fixtureFaults.failEventLogAppend = false;
      throw new Error('forced event log receipt loss');
    }
    return actual.appendFileSync(filename, data, options);
  };
  const rmdirSync: typeof actual.rmdirSync = (filename, options) => {
    if (fixtureFaults.failLockRelease && typeof filename === 'string' && path.basename(filename) === 'writer.lock') {
      fixtureFaults.failLockRelease = false;
      throw new Error('forced writer lock release failure');
    }
    return actual.rmdirSync(filename, options);
  };
  const statSync = ((filename: Parameters<typeof actual.statSync>[0], options?: Parameters<typeof actual.statSync>[1]) => {
    if (fixtureFaults.failWeightStat && typeof filename === 'string' && path.basename(path.dirname(filename)) === 'generations') {
      fixtureFaults.failWeightStat = false;
      throw new Error('forced weight file timestamp failure');
    }
    return actual.statSync(filename, options);
  }) as typeof actual.statSync;
  const overrides = { renameSync, appendFileSync, rmdirSync, statSync };
  return { ...actual, ...overrides, default: { ...actual, ...overrides } };
});
vi.mock('../../db', () => {
  const unexpectedQuery = () => { throw new Error('Unexpected database access in predictive weights route fixture'); };
  const db = { execute: unexpectedQuery, select: unexpectedQuery, insert: unexpectedQuery };
  const pool = { query: unexpectedQuery, connect: unexpectedQuery, on: vi.fn() };
  return {
    db, pool, diagDb: db, diagPool: pool, DIAG_POOL_MAX: 4,
    getPoolIdleClientErrorCount: () => 0,
    getPoolCheckedOutClientErrorCount: () => 0,
  };
});
vi.mock('../../storage', async original => {
  const actual = await original<typeof import('../../storage')>();
  const fixture = {
    getUser: async (id: string) => id === 'weight-test-user' ? { role: 'admin', isAdmin: true } : undefined,
    createTransparencyLog: writeTransparency,
  };
  return { ...actual, storage: new Proxy(actual.storage, {
    get: (target, key) => key in fixture ? Reflect.get(fixture, key) : Reflect.get(target, key),
  }) };
});

// Keep route registration and the real recalibration task while isolating unrelated startup jobs.
vi.mock('../../services/drift-detector', async original => ({
  ...await original<typeof import('../../services/drift-detector')>(),
  startDriftDetector: vi.fn(),
}));
vi.mock('../../services/market-context-engine', async original => ({
  ...await original<typeof import('../../services/market-context-engine')>(),
  initMarketContextEngine: vi.fn(),
}));
vi.mock('../../services/external-macro-feed', async original => ({
  ...await original<typeof import('../../services/external-macro-feed')>(),
  initExternalMacroFeed: vi.fn(async () => undefined),
}));
vi.mock('../../services/amr-equity-feed.js', () => ({ startAmrEquityFeed: vi.fn() }));
vi.mock('../../services/amr-weather-report.js', () => ({ runAmrWeatherCycle: vi.fn() }));
vi.mock('../../core/cache/cost-cache.js', async original => ({
  ...await original<typeof import('../../core/cache/cost-cache.js')>(),
  startObservabilityLoop: vi.fn(),
}));

const SECRET = 'fixed-predictive-weights-route-test-key';
const validAuth = jwt.sign({ id: 'weight-test-user', username: 'weight-test' }, SECRET);
const taskName = 'predictive_weight_recalibration';
const weeklyInterval = 7 * 24 * 60 * 60 * 1000;
let root: string;
let server: Server;
let base: string;

beforeAll(async () => {
  vi.stubEnv('JWT_SECRET', SECRET);
  vi.stubEnv('JWT_REFRESH_SECRET', 'fixed-predictive-weights-refresh-test-key');
  const { schedulerRegistry } = await import('../../services/scheduler-registry');
  await import('../../services/autonomy-scheduler');
  schedulerRegistry.registerTask({
    name: 'unrelated-fixture', description: 'Unrelated fixture', intervalMs: 200,
    frequency: 'weekly', lastRun: null, nextRun: null, status: 'idle', run: async () => {},
  });
  const app = express();
  app.use(express.json());
  app.use((req, res, next) => {
    if (req.get('x-fixture-drop-reply') === '1') {
      res.json = () => {
        res.destroy();
        return res;
      };
    }
    next();
  });
  const { registerRoutes } = await import('../../routes');
  const routes = await registerRoutes(app);
  app.use('/api', routes.apiRouter);
  server = routes.httpServer.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Expected local HTTP fixture');
  base = `http://127.0.0.1:${address.port}/api`;
}, 30_000);

afterAll(async () => {
  if (server?.listening) {
    server.close();
    await once(server, 'close');
  }
  vi.unstubAllEnvs();
});

beforeEach(() => {
  writeTransparency.mockClear();
  fixtureFaults.failHistoryRename = false;
  fixtureFaults.failEventLogAppend = false;
  fixtureFaults.failLockRelease = false;
  fixtureFaults.failWeightStat = false;
  fixtureFaults.checksumCallsUntilFault = 0;
  root = mkdtempSync(path.join(realpathSync(tmpdir()), 'kd248-weight-routes-'));
  vi.stubEnv('PREDICTIVE_WEIGHTS_ROOT', root);
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

async function post(route: string, token: string | null = validAuth, task = taskName) {
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (token) headers.authorization = `Bearer ${token}`;
  const response = await fetch(`${base}/${route}`, {
    method: 'POST', headers, body: JSON.stringify({ taskName: task }),
  });
  return { status: response.status, body: await response.json() };
}

function seedPrior() {
  const bytes = Buffer.from(JSON.stringify({
    ...Object.fromEntries(CANONICAL_REGIMES.map(regime => [
      regime, { momentum: 0.4, volatility: 0.25, trend: 0.35 },
    ])),
    _schema: 'predictive-weights/v1.1',
    _metadata: { version: 2, source: 'VTS', updatedAt: '2026-12-14T02:39:43.000Z' },
  }));
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  const pointer = path.join(root, 'current.json');
  const directory = path.join(root, 'generations');
  mkdirSync(directory);
  writeFileSync(path.join(directory, `${sha256}.json`), bytes);
  const descriptor = JSON.stringify({ sha256, bytes: bytes.length, version: 2 });
  writeFileSync(pointer, descriptor);
  return { bytes, sha256, pointer, directory, descriptor };
}

it('preserves authenticated route contracts and never writes when held or the pin fails verification', async () => {
  const { bytes, sha256, pointer, directory, descriptor } = seedPrior();
  vi.stubEnv('PREDICTIVE_WEIGHTS_MODE', 'held');
  vi.stubEnv('PREDICTIVE_WEIGHTS_PIN_SHA256', sha256);

  const triggerRoutes = ['calibration/ml/recalibration/trigger', 'schedulers/run'];
  for (const route of triggerRoutes) {
    expect(await post(route, null)).toMatchObject({ status: 401 });
    expect(await post(route, 'not-a-valid-token')).toMatchObject({ status: 401 });
  }
  expect(writeTransparency).not.toHaveBeenCalled();
  const unknownUser = jwt.sign({ id: 'missing-user' }, SECRET);
  expect(await post('schedulers/run', unknownUser)).toMatchObject({ status: 401 });
  for (const route of triggerRoutes) {
    expect(await post(route)).toMatchObject({ status: 409, body: { ok: false, outcome: 'held' } });
  }
  const statusUrl = `${base}/calibration/ml/status`;
  const authorization = { authorization: `Bearer ${validAuth}` };
  const heldStatus = await fetch(statusUrl, { headers: authorization });
  expect(heldStatus.status).toBe(200);
  expect(await heldStatus.json()).toMatchObject({
    servingProcess: { pid: process.pid, buildSha: null },
    recalibrationStatus: { sha256, bytes: bytes.length, held: true },
  });
  vi.stubEnv('PREDICTIVE_WEIGHTS_PIN_SHA256', '0'.repeat(64));
  for (const route of triggerRoutes) {
    expect(await post(route)).toMatchObject({ status: 503, body: { ok: false, outcome: 'invalid' } });
  }
  const invalidStatus = await fetch(statusUrl, { headers: authorization });
  expect(invalidStatus.status).toBe(500);
  expect(await post('schedulers/run', validAuth, 'unrelated-fixture')).toEqual({
    status: 200, body: { ok: true, message: 'Task unrelated-fixture executed successfully' },
  });
  expect(writeTransparency).toHaveBeenCalledTimes(3);
  expect(writeTransparency).toHaveBeenNthCalledWith(1, expect.objectContaining({ taskName, success: false }));
  expect(writeTransparency).toHaveBeenNthCalledWith(2, expect.objectContaining({ taskName, success: false }));
  expect(writeTransparency).toHaveBeenNthCalledWith(3, expect.objectContaining({ taskName: 'unrelated-fixture', success: true }));

  const { schedulerRegistry } = await import('../../services/scheduler-registry');
  vi.useFakeTimers({ toFake: ['setTimeout', 'setInterval', 'clearTimeout', 'clearInterval'] });
  try {
    vi.stubEnv('PREDICTIVE_WEIGHTS_PIN_SHA256', sha256);
    await schedulerRegistry.startTask(taskName);
    await vi.advanceTimersByTimeAsync(weeklyInterval - 1);
    expect(writeTransparency).toHaveBeenCalledTimes(3);
    await vi.advanceTimersByTimeAsync(1);
    // Both existing timers reach the writer on the first boundary.
    expect(writeTransparency).toHaveBeenCalledTimes(5);
    for (const index of [4, 5]) {
      expect(writeTransparency).toHaveBeenNthCalledWith(index, expect.objectContaining({
        taskName, success: false, resultSummary: 'Predictive weights are held for the deployment readback',
      }));
    }
    vi.stubEnv('PREDICTIVE_WEIGHTS_PIN_SHA256', '0'.repeat(64));
    await vi.advanceTimersByTimeAsync(weeklyInterval);
    expect(writeTransparency).toHaveBeenCalledTimes(6);
    expect(schedulerRegistry.getTaskStatus(taskName)).toMatchObject({ status: 'error', lastOutcome: 'invalid' });
  } finally {
    schedulerRegistry.stopTask(taskName);
    vi.useRealTimers();
  }
  expect(readFileSync(pointer, 'utf8')).toBe(descriptor);
  expect(readdirSync(directory)).toEqual([`${sha256}.json`]);
  expect(readFileSync(path.join(directory, `${sha256}.json`))).toEqual(bytes);
}, 15_000);

it.skipIf(process.platform === 'win32')('carries real unchanged and committed generations through both routes and timer callbacks', async () => {
  const workingDirectory = process.cwd();
  const scratch = mkdtempSync(path.join(realpathSync(tmpdir()), 'kd248-weight-telemetry-'));
  const telemetry = path.join(scratch, 'logs', 'telemetry');
  const snapshotName = 'regime_performance_fixture.json';
  const history = path.join(telemetry, 'recalibration_history.json');
  const { pointer } = seedPrior();
  const { schedulerRegistry } = await import('../../services/scheduler-registry');
  const { readPredictiveWeights } = await import('../../core/archival/predictive-weights-state');
  const { getRecalibrationStatus } = await import('../../scripts/recalibrate-predictive-weights');
  try {
    mkdirSync(telemetry, { recursive: true });
    writeFileSync(path.join(telemetry, 'regime_performance_manifest.json'), JSON.stringify([{ filename: snapshotName }]));
    process.chdir(scratch);
    vi.stubEnv('PREDICTIVE_WEIGHTS_MODE', 'active');
    vi.stubEnv('PREDICTIVE_WEIGHTS_PIN_SHA256', undefined);
    const snapshot = ({ momentum, volatility, trend }: { momentum: number; volatility: number; trend: number }) => {
      writeFileSync(path.join(telemetry, snapshotName), JSON.stringify(
        Object.fromEntries(CANONICAL_REGIMES.map(regime => [
          regime, { fixture: { winRate: momentum, avgPnL: volatility, skipRatio: 1 - trend } },
        ])),
      ));
    };
    const prior = readPredictiveWeights();
    const input = { momentum: 0.4, volatility: 0.25, trend: 0.35 };
    snapshot(input);
    const startPointer = readFileSync(pointer);
    for (const route of ['calibration/ml/recalibration/trigger', 'schedulers/run']) {
      expect(await post(route)).toMatchObject({ status: 200, body: { ok: true, outcome: 'unchanged' } });
      expect(readFileSync(pointer)).toEqual(startPointer);
    }

    const snapshotA = { momentum: 1, volatility: 0, trend: 0 };
    snapshot(snapshotA);
    // The first audit checksum is for the incumbent. Fault the candidate's checksum.
    fixtureFaults.checksumCallsUntilFault = 2;
    expect(await post('schedulers/run')).toMatchObject({
      status: 503, body: { outcome: 'invalid', message: 'forced audit checksum failure' },
    });
    expect(readFileSync(pointer)).toEqual(startPointer);
    expect(existsSync(history)).toBe(false);
    expect(await post('calibration/ml/recalibration/trigger')).toMatchObject({
      status: 200, body: { ok: true, outcome: 'committed', recalibrationStatus: { version: prior.descriptor.version + 1 } },
    });
    const first = readPredictiveWeights();
    for (const regime of CANONICAL_REGIMES) {
      expect(first.weights[regime]).toEqual({ momentum: 0.76, volatility: 0.1, trend: 0.14 });
    }
    expect(await post('schedulers/run')).toMatchObject({ status: 200, body: { ok: true, outcome: 'already_applied' } });
    snapshot({ momentum: 0, volatility: 1, trend: 0 });
    writeTransparency.mockRejectedValueOnce(new Error('forced transparency receipt loss'));
    expect(await post('schedulers/run')).toMatchObject({
      status: 200, body: { ok: true, outcome: 'committed', transparencyRecorded: false },
    });
    const second = readPredictiveWeights();
    for (const regime of CANONICAL_REGIMES) {
      expect(second.weights[regime]).toEqual({ momentum: 0.304, volatility: 0.64, trend: 0.056 });
    }

    const secondPointer = readFileSync(pointer);
    snapshot(snapshotA);
    const repeats = await Promise.all(['calibration/ml/recalibration/trigger', 'schedulers/run'].map(route => post(route)));
    for (const reply of repeats) {
      expect(reply).toMatchObject({ status: 200, body: { ok: true, outcome: 'already_applied' } });
    }
    expect(repeats[0].body.recalibrationStatus.sha256).toBe(second.descriptor.sha256);
    expect(repeats[1].body.sha256).toBe(second.descriptor.sha256);
    expect(readFileSync(pointer)).toEqual(secondPointer);
    expect(JSON.parse(readFileSync(history, 'utf8'))).toHaveLength(2);
    snapshot(second.weights[CANONICAL_REGIMES[0]]);
    vi.useFakeTimers({ toFake: ['setTimeout', 'setInterval', 'clearTimeout', 'clearInterval'] });
    try {
      await schedulerRegistry.startTask(taskName, true);
      await vi.advanceTimersByTimeAsync(0);
      expect(schedulerRegistry.getTaskStatus(taskName)).toMatchObject({ status: 'idle', lastOutcome: 'unchanged' });
      expect(readFileSync(pointer)).toEqual(secondPointer);
      snapshot({ momentum: 0, volatility: 0, trend: 1 });
      fixtureFaults.failHistoryRename = true;
      await vi.advanceTimersByTimeAsync(weeklyInterval);
      expect(schedulerRegistry.getTaskStatus(taskName)).toMatchObject({ status: 'idle', lastOutcome: 'committed' });
      expect(getRecalibrationStatus()).toMatchObject({ historyPending: true });
    } finally {
      schedulerRegistry.stopTask(taskName);
      vi.useRealTimers();
    }
    const third = readPredictiveWeights();
    fixtureFaults.failEventLogAppend = true;
    expect(await post('schedulers/run')).toMatchObject({
      status: 200, body: {
        ok: true, outcome: 'recovered', historyPending: false,
        eventLogFailures: [{ version: third.descriptor.version, sha256: third.descriptor.sha256 }],
      },
    });
    expect(await post('schedulers/run')).toMatchObject({ status: 200, body: { outcome: 'already_applied' } });
    expect(readPredictiveWeights().descriptor).toEqual(third.descriptor);
    for (const regime of CANONICAL_REGIMES) {
      expect(third.weights[regime]).toEqual({ momentum: 0.122, volatility: 0.256, trend: 0.622 });
    }
    expect(third.descriptor.previousSha256).toBe(second.descriptor.sha256);
    snapshot({ momentum: 0.5, volatility: 0.25, trend: 0.25 });
    await expect(fetch(`${base}/schedulers/run`, {
      method: 'POST',
      headers: { authorization: `Bearer ${validAuth}`, 'content-type': 'application/json', 'x-fixture-drop-reply': '1' },
      body: JSON.stringify({ taskName }),
    })).rejects.toThrow();
    const fourth = readPredictiveWeights();
    expect(fourth.descriptor.previousSha256).toBe(third.descriptor.sha256);
    expect(await post('schedulers/run')).toMatchObject({ status: 200, body: { outcome: 'already_applied' } });
    expect(readPredictiveWeights().descriptor).toEqual(fourth.descriptor);
    expect(JSON.parse(readFileSync(history, 'utf8')).map((entry: { sha256: string }) => entry.sha256))
      .toEqual([first, second, third, fourth].map(generation => generation.descriptor.sha256));
    expect(readdirSync(path.join(root, 'generations')).sort()).toEqual(
      [prior, first, second, third, fourth].map(generation => `${generation.descriptor.sha256}.json`).sort(),
    );
    const firstBytes = readFileSync(first.filename);
    try {
      writeFileSync(first.filename, Buffer.concat([firstBytes, Buffer.from(' ')]));
      snapshot({ momentum: 0.25, volatility: 0.5, trend: 0.25 });
      expect(await post('schedulers/run')).toMatchObject({ status: 503, body: { outcome: 'invalid' } });
      expect(readPredictiveWeights().descriptor).toEqual(fourth.descriptor);
      expect(JSON.parse(readFileSync(history, 'utf8'))).toHaveLength(4);
    } finally {
      writeFileSync(first.filename, firstBytes);
    }
    fixtureFaults.failHistoryRename = true;
    expect(await post('schedulers/run')).toMatchObject({
      status: 200, body: { ok: true, outcome: 'committed', historyPending: true },
    });
    const fifth = readPredictiveWeights();
    snapshot({ momentum: 0.25, volatility: 0.25, trend: 0.5 });
    fixtureFaults.failEventLogAppend = true;
    vi.useFakeTimers({ toFake: ['setTimeout', 'setInterval', 'clearTimeout', 'clearInterval'] });
    const task = schedulerRegistry.getTaskStatus(taskName)!;
    const initialDelay = task.getInitialDelay;
    // Keep the initial timeout out of this check so only the recurring callback writes the receipt.
    task.getInitialDelay = () => weeklyInterval + 1;
    try {
      await schedulerRegistry.startTask(taskName);
      await vi.advanceTimersByTimeAsync(weeklyInterval);
      expect(schedulerRegistry.getTaskStatus(taskName)).toMatchObject({ status: 'idle', lastOutcome: 'committed' });
    } finally {
      schedulerRegistry.stopTask(taskName);
      task.getInitialDelay = initialDelay;
      vi.useRealTimers();
    }
    const sixth = readPredictiveWeights();
    expect(writeTransparency).toHaveBeenLastCalledWith(expect.objectContaining({
      taskName, success: true,
      resultSummary: `Predictive weights committed at generation v${sixth.descriptor.version}. Event log append failed for generation v${fifth.descriptor.version} (sha256:${fifth.descriptor.sha256})`,
    }));
    expect(sixth.descriptor.previousSha256).toBe(fifth.descriptor.sha256);
    expect(JSON.parse(readFileSync(history, 'utf8')).map((entry: { sha256: string }) => entry.sha256))
      .toEqual([first, second, third, fourth, fifth, sixth].map(generation => generation.descriptor.sha256));
    const events = readFileSync('logs/system_events.log', 'utf8');
    expect(events).not.toContain(fifth.descriptor.sha256);
    expect(events).toContain(sixth.descriptor.sha256);

    snapshot({ momentum: 0.25, volatility: 0.75, trend: 0 });
    fixtureFaults.failHistoryRename = true;
    expect(await post('schedulers/run')).toMatchObject({
      status: 200, body: { ok: true, outcome: 'committed', historyPending: true },
    });
    const seventh = readPredictiveWeights();
    const seventhPointer = readFileSync(pointer);
    const snapshotPath = path.join(telemetry, snapshotName);
    const snapshotBytes = readFileSync(snapshotPath);
    rmSync(snapshotPath);
    fixtureFaults.failEventLogAppend = true;
    fixtureFaults.failLockRelease = true;
    const refused = await post('schedulers/run');
    const eventFailure = { version: seventh.descriptor.version, sha256: seventh.descriptor.sha256 };
    expect(refused).toMatchObject({
      status: 503, body: { ok: false, outcome: 'invalid', eventLogFailures: [eventFailure], writerLockReleased: false },
    });
    const retainedFailure = `Event log append failed for generation v${eventFailure.version} (sha256:${eventFailure.sha256})`;
    expect(refused.body.message).toContain(snapshotName);
    expect(refused.body.message).toContain(retainedFailure);
    expect(refused.body.message).toContain('Writer lock release failed');
    expect(writeTransparency).toHaveBeenLastCalledWith(expect.objectContaining({
      taskName, success: false, resultSummary: refused.body.message,
    }));
    expect(readFileSync(pointer)).toEqual(seventhPointer);
    expect(JSON.parse(readFileSync(history, 'utf8')).map((entry: { sha256: string }) => entry.sha256))
      .toEqual([first, second, third, fourth, fifth, sixth, seventh].map(generation => generation.descriptor.sha256));
    expect(readFileSync('logs/system_events.log', 'utf8')).not.toContain(eventFailure.sha256);
    const residualLock = path.join(root, 'writer.lock');
    expect(existsSync(residualLock)).toBe(true);
    writeFileSync(snapshotPath, snapshotBytes);
    const repairedHistory = readFileSync(history);
    expect(await post('schedulers/run')).toMatchObject({ status: 409, body: { outcome: 'busy' } });
    expect(readFileSync(pointer)).toEqual(seventhPointer);
    expect(readFileSync(history)).toEqual(repairedHistory);
    rmSync(residualLock, { recursive: true });
    expect(await post('schedulers/run')).toMatchObject({
      status: 200, body: { ok: true, outcome: 'already_applied', sha256: eventFailure.sha256 },
    });
    expect(readFileSync(pointer)).toEqual(seventhPointer);
    expect(readFileSync(history)).toEqual(repairedHistory);
  } finally {
    process.chdir(workingDirectory);
    rmSync(scratch, { recursive: true, force: true });
  }
}, 15_000);

it.skipIf(process.platform === 'win32').each([
  { route: 'calibration/ml/recalibration/trigger', lockFault: true, statFault: false },
  { route: 'schedulers/run', lockFault: true, statFault: false },
  { route: 'calibration/ml/recalibration/trigger', lockFault: false, statFault: true },
])('reports the verified publication through $route with lock fault $lockFault or timestamp fault $statFault', async ({
  route, lockFault, statFault,
}) => {
  const workingDirectory = process.cwd();
  const scratch = mkdtempSync(path.join(realpathSync(tmpdir()), 'kd248-weight-reporting-'));
  const telemetry = path.join(scratch, 'logs', 'telemetry');
  const snapshotName = 'regime_performance_fixture.json';
  const { pointer } = seedPrior();
  const { readPredictiveWeights } = await import('../../core/archival/predictive-weights-state');
  try {
    mkdirSync(telemetry, { recursive: true });
    writeFileSync(path.join(telemetry, 'regime_performance_manifest.json'), JSON.stringify([{ filename: snapshotName }]));
    writeFileSync(path.join(telemetry, snapshotName), JSON.stringify(
      Object.fromEntries(CANONICAL_REGIMES.map(regime => [
        regime, { fixture: { winRate: 1, avgPnL: 0, skipRatio: 1 } },
      ])),
    ));
    process.chdir(scratch);
    vi.stubEnv('PREDICTIVE_WEIGHTS_MODE', 'active');
    vi.stubEnv('PREDICTIVE_WEIGHTS_PIN_SHA256', undefined);
    const prior = readPredictiveWeights();
    fixtureFaults.failLockRelease = lockFault;
    fixtureFaults.failWeightStat = statFault;
    const response = await post(route);
    const current = readPredictiveWeights();
    expect(current.descriptor.version).toBe(prior.descriptor.version + 1);
    expect(response).toMatchObject({ status: 200, body: { ok: true, outcome: 'committed' } });
    const receipt = route === 'schedulers/run' ? response.body : response.body.recalibrationStatus;
    expect(receipt).toMatchObject({ sha256: current.descriptor.sha256, version: current.descriptor.version });
    expect(receipt.writerLockReleased).toBe(lockFault ? false : undefined);
    if (statFault) {
      expect(response.body.fileInfo).toEqual({ path: current.filename, size: current.descriptor.bytes, timestampsAvailable: false });
    }
    expect(existsSync(path.join(root, 'writer.lock'))).toBe(lockFault);
    const committedPointer = readFileSync(pointer);
    expect(await post(route)).toMatchObject(lockFault
      ? { status: 409, body: { outcome: 'busy' } }
      : { status: 200, body: { outcome: 'already_applied' } });
    expect(readFileSync(pointer)).toEqual(committedPointer);
    expect(JSON.parse(readFileSync(path.join(telemetry, 'recalibration_history.json'), 'utf8')))
      .toMatchObject([{ version: current.descriptor.version, sha256: current.descriptor.sha256 }]);
  } finally {
    process.chdir(workingDirectory);
    rmSync(scratch, { recursive: true, force: true });
  }
}, 15_000);

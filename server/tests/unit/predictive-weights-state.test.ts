import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CANONICAL_REGIMES } from '../../config/canonical-regime-strategy-map';
import {
  PredictiveWeightsBusyError, PredictiveWeightsHeldError, readPredictiveWeights, withPredictiveWeightsWriter,
} from '../../core/archival/predictive-weights-state';

let root: string;

function fixture(version = 2) {
  return {
    ...Object.fromEntries(CANONICAL_REGIMES.map(regime => [
      regime,
      { momentum: 0.4, volatility: 0.25, trend: 0.35 },
    ])),
    _schema: 'predictive-weights/v1.1',
    _metadata: { version, source: 'VTS', updatedAt: '2026-12-14T02:39:43.000Z' },
  };
}

function seed(bytes: Buffer, version = 2) {
  const descriptor = { sha256: createHash('sha256').update(bytes).digest('hex'), bytes: bytes.length, version };
  const filename = path.join(root, 'generations', `${descriptor.sha256}.json`);
  writeFileSync(filename, bytes);
  writeFileSync(path.join(root, 'current.json'), JSON.stringify(descriptor));
  return { descriptor, filename };
}

beforeEach(() => {
  root = mkdtempSync(path.join(realpathSync(tmpdir()), 'kd248-weight-state-'));
  mkdirSync(path.join(root, 'generations'));
  vi.stubEnv('PREDICTIVE_WEIGHTS_ROOT', root);
  vi.stubEnv('PREDICTIVE_WEIGHTS_MODE', 'active');
  vi.stubEnv('PREDICTIVE_WEIGHTS_PIN_SHA256', undefined);
});

afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(root, { recursive: true, force: true });
});

describe('predictive weights state', () => {
  it('uses the pinned generation bytes for both reads and the held-state check', async () => {
    const weights = fixture();
    const bytes = Buffer.from(JSON.stringify(weights, null, 2));
    const { descriptor, filename } = seed(bytes);
    vi.stubEnv('PREDICTIVE_WEIGHTS_MODE', 'held');
    vi.stubEnv('PREDICTIVE_WEIGHTS_PIN_SHA256', descriptor.sha256);

    expect(readPredictiveWeights()).toEqual({ descriptor, filename, weights, held: true });
    expect(() => readPredictiveWeights({ requireActive: true })).toThrow(PredictiveWeightsHeldError);
    const writer = vi.fn();
    await expect(withPredictiveWeightsWriter(writer)).rejects.toThrow(PredictiveWeightsHeldError);
    expect(writer).not.toHaveBeenCalled();
    expect(readFileSync(filename)).toEqual(bytes);
  });

  it('refuses a matched older descriptor and blob under an independent newer pin', () => {
    const current = seed(Buffer.from(JSON.stringify(fixture(3))), 3);
    seed(Buffer.from(JSON.stringify(fixture(2))), 2);
    // The pair is structurally valid. Only the independent freeze pin detects the rollback.
    expect(readPredictiveWeights().descriptor.version).toBe(2);
    vi.stubEnv('PREDICTIVE_WEIGHTS_MODE', 'held');
    vi.stubEnv('PREDICTIVE_WEIGHTS_PIN_SHA256', current.descriptor.sha256);
    expect(() => readPredictiveWeights()).toThrow(/independent deployment pin/);
    vi.stubEnv('PREDICTIVE_WEIGHTS_PIN_SHA256', undefined);
    expect(() => readPredictiveWeights()).toThrow(/valid independent pin/);
  });

  it('detects changed bytes even when size and parsed schema still match', () => {
    const weights = fixture();
    const bytes = Buffer.from(JSON.stringify(weights));
    const { filename } = seed(bytes);
    const changed = Buffer.from(JSON.stringify({
      ...weights,
      _metadata: { ...weights._metadata, updatedAt: '2026-12-14T02:39:44.000Z' },
    }));
    expect(changed.length).toBe(bytes.length);
    expect(changed).not.toEqual(bytes);
    writeFileSync(filename, changed);
    expect(() => readPredictiveWeights()).toThrow(/bytes do not match/);
  });

  it('refuses the checkout root and never falls back to the tracked legacy file', () => {
    const legacy = readFileSync(path.join(process.cwd(), 'bridge', 'canonical', 'phase9_predictive-learning.json'));
    expect(() => readPredictiveWeights()).toThrow(/current\.json/);
    seed(legacy, 1);
    expect(() => readPredictiveWeights()).toThrow(/Incomplete predictive weight vector/);
    vi.stubEnv('PREDICTIVE_WEIGHTS_ROOT', process.cwd());
    expect(() => readPredictiveWeights()).toThrow(/outside the checkout/);
  });

  it('refuses sparse and zero-score legacy outputs with matching descriptors', () => {
    const weights = fixture();
    const sparse = { ...weights };
    delete sparse[CANONICAL_REGIMES[0]];
    delete sparse[CANONICAL_REGIMES[1]];
    seed(Buffer.from(JSON.stringify(sparse)));
    expect(() => readPredictiveWeights()).toThrow(/exactly the canonical regimes/);
    const regime = CANONICAL_REGIMES[0];
    seed(Buffer.from(JSON.stringify({
      ...weights,
      [regime]: { momentum: 0.598, volatility: 0.198, trend: 0.198 },
    })));
    expect(() => readPredictiveWeights()).toThrow(/not normalized/);
    seed(Buffer.from(JSON.stringify({
      ...weights,
      [regime]: { momentum: 0.401, volatility: 0.251, trend: 0.35 },
    })));
    expect(readPredictiveWeights().weights[regime].trend).toBe(0.35);
  });

  it('refuses another writer without touching the pointer', async () => {
    const current = seed(Buffer.from(JSON.stringify(fixture())));
    mkdirSync(path.join(root, 'writer.lock'));
    const writer = vi.fn();
    await expect(withPredictiveWeightsWriter(writer)).rejects.toThrow(PredictiveWeightsBusyError);
    expect(writer).not.toHaveBeenCalled();
    expect(readPredictiveWeights().descriptor).toEqual(current.descriptor);
  });

  // The actual directory durability contract runs on the Linux deployment platform.
  it.skipIf(process.platform === 'win32')('publishes one verified successor and leaves its predecessor readable', async () => {
    const original = Buffer.from(JSON.stringify(fixture()));
    const current = seed(original);
    const candidate = fixture(3);
    const bytes = Buffer.from(JSON.stringify({
      ...candidate,
      _metadata: {
        ...candidate._metadata,
        recalibration: { snapshotSha256: '1'.repeat(64), previousSha256: current.descriptor.sha256 },
      },
    }, null, 2));
    const { outcome: published, lockReleased } = await withPredictiveWeightsWriter(async (generation, publish) => {
      expect(generation.descriptor).toEqual(current.descriptor);
      await expect(withPredictiveWeightsWriter(vi.fn())).rejects.toThrow(PredictiveWeightsBusyError);
      const successor = publish(bytes);
      expect(() => publish(bytes)).toThrow(/one attempt per operation/);
      return successor;
    });
    expect(lockReleased).toBe(true);
    expect(published.descriptor.previousSha256).toBe(current.descriptor.sha256);
    expect(readPredictiveWeights()).toEqual(published);
    expect(readFileSync(published.filename)).toEqual(bytes);
    expect(readFileSync(current.filename)).toEqual(original);
  });

  it.skipIf(process.platform === 'win32')('keeps the previous generation when a computed successor is invalid', async () => {
    const original = Buffer.from(JSON.stringify(fixture()));
    const current = seed(original);
    const incomplete = fixture(3);
    delete incomplete[CANONICAL_REGIMES[0]];
    await expect(withPredictiveWeightsWriter((_generation, publish) => publish(Buffer.from(JSON.stringify(incomplete)))))
      .rejects.toThrow(/exactly the canonical regimes/);
    expect(readPredictiveWeights().descriptor).toEqual(current.descriptor);
    expect(readFileSync(current.filename)).toEqual(original);
  });
});

import { createHash, randomUUID } from 'node:crypto';
import {
  closeSync, constants, fstatSync, fsyncSync, linkSync, lstatSync, mkdirSync, openSync,
  readFileSync, realpathSync, renameSync, rmdirSync, unlinkSync, writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { CANONICAL_REGIMES, type CanonicalRegimeType } from '../../config/canonical-regime-strategy-map';

const SCHEMA = 'predictive-weights/v1.1';
const DIGEST = /^[0-9a-f]{64}$/;
const COMPONENTS = ['momentum', 'volatility', 'trend'] as const;
// Normalization rounds three components, then smoothing rounds all three
// again. Three thousandths bounds that error with a validated prior.
const SUM_TOLERANCE = 0.003 + Number.EPSILON;

export type WeightVector = Record<(typeof COMPONENTS)[number], number>;
type Weights = Record<CanonicalRegimeType, WeightVector> & {
  _schema: typeof SCHEMA;
  _metadata: {
    version: number;
    source: 'VTS';
    updatedAt: string;
    dynamicROISettings?: { baseROI?: number };
    recalibration?: { snapshotSha256: string; previousSha256: string };
  };
};

interface Descriptor {
  sha256: string;
  bytes: number;
  version: number;
  previousSha256?: string;
}

interface ResolvedWeights {
  descriptor: Descriptor;
  filename: string;
  weights: Weights;
  held: boolean;
}

interface StateLocation {
  root: string;
  pinnedSha256: string | null;
}

export class PredictiveWeightsHeldError extends Error {
  constructor() {
    super('Predictive weights are held for the deployment readback');
  }
}

export class PredictiveWeightsBusyError extends Error {
  constructor() {
    super('Another predictive weight writer holds the state lock');
  }
}

export class PredictiveWeightsPublicationUncertainError extends Error {
  constructor(cause: unknown) {
    super('Predictive weights pointer moved before publication could be verified', { cause });
  }
}

export class PredictiveWeightsWriterLockReleaseError extends Error {
  constructor(cause: unknown) {
    super('Predictive weights operation failed and the writer lock could not be released', { cause });
  }
}

function isFsError(error: unknown, code: string): boolean {
  return error instanceof Error && (error as NodeJS.ErrnoException).code === code;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

function parseJson(bytes: Buffer): unknown {
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
}

function readRegularFile(filename: string): Buffer {
  if (!lstatSync(filename).isFile()) {
    throw new Error('Predictive weight state requires regular, non-symlink files');
  }
  const fd = openSync(filename, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
  try {
    if (!fstatSync(fd).isFile()) throw new Error('Predictive weight state requires regular files');
    return readFileSync(fd);
  } finally {
    closeSync(fd);
  }
}

function resolveStateLocation(): StateLocation {
  const configuredRoot = process.env.PREDICTIVE_WEIGHTS_ROOT;
  if (!configuredRoot || !path.isAbsolute(configuredRoot)) {
    throw new Error('PREDICTIVE_WEIGHTS_ROOT must name an absolute state directory');
  }

  const root = realpathSync(configuredRoot);
  const relative = path.relative(realpathSync(process.cwd()), root);
  const insideCheckout = !relative || (
    !path.isAbsolute(relative) && relative !== '..' && !relative.startsWith(`..${path.sep}`)
  );
  if (path.relative(path.resolve(configuredRoot), root) || insideCheckout || !lstatSync(root).isDirectory()) {
    throw new Error('Predictive weight state requires a real directory outside the checkout');
  }

  const mode = process.env.PREDICTIVE_WEIGHTS_MODE;
  const pin = process.env.PREDICTIVE_WEIGHTS_PIN_SHA256;
  if (mode === 'held' && pin && DIGEST.test(pin)) return { root, pinnedSha256: pin };
  if (mode === 'active' && !pin) return { root, pinnedSha256: null };
  throw new Error('Predictive weight state requires an explicit mode and a valid independent pin while held');
}

function parseDescriptor(bytes: Buffer): Descriptor {
  const value = parseJson(bytes);
  if (
    !isRecord(value) || typeof value.sha256 !== 'string' || !DIGEST.test(value.sha256)
    || !isPositiveInteger(value.bytes) || !isPositiveInteger(value.version)
  ) {
    throw new Error('Invalid predictive weight descriptor');
  }
  const descriptor = { sha256: value.sha256, bytes: value.bytes, version: value.version };
  if (value.previousSha256 === undefined) return descriptor;
  if (typeof value.previousSha256 !== 'string' || !DIGEST.test(value.previousSha256) || value.previousSha256 === value.sha256) {
    throw new Error('Invalid predictive weight descriptor predecessor');
  }
  return { ...descriptor, previousSha256: value.previousSha256 };
}

function parseWeights(bytes: Buffer, version: number): Weights {
  const value = parseJson(bytes);
  if (!isRecord(value) || value._schema !== SCHEMA || !isRecord(value._metadata)) {
    throw new Error('Invalid predictive weight schema');
  }
  const metadata = value._metadata;
  if (
    metadata.version !== version || metadata.source !== 'VTS'
    || typeof metadata.updatedAt !== 'string' || !Number.isFinite(Date.parse(metadata.updatedAt))
  ) {
    throw new Error('Invalid predictive weight generation metadata');
  }
  const roi = metadata.dynamicROISettings;
  if (roi !== undefined && (!isRecord(roi) || (roi.baseROI !== undefined && !Number.isFinite(roi.baseROI)))) {
    throw new Error('Invalid predictive weight ROI settings');
  }
  const recalibration = metadata.recalibration;
  if (recalibration !== undefined && (
    !isRecord(recalibration)
    || typeof recalibration.snapshotSha256 !== 'string' || !DIGEST.test(recalibration.snapshotSha256)
    || typeof recalibration.previousSha256 !== 'string' || !DIGEST.test(recalibration.previousSha256)
  )) {
    throw new Error('Invalid predictive weight recalibration ancestry');
  }

  if (Object.keys(value).length !== CANONICAL_REGIMES.length + 2) {
    throw new Error('Predictive weight generation must contain exactly the canonical regimes');
  }
  for (const regime of CANONICAL_REGIMES) {
    const vector = value[regime];
    if (!isRecord(vector) || Object.keys(vector).length !== COMPONENTS.length) {
      throw new Error(`Incomplete predictive weight vector for ${regime}`);
    }
    let sum = 0;
    for (const component of COMPONENTS) {
      const weight = vector[component];
      if (typeof weight !== 'number' || !Number.isFinite(weight) || weight < 0 || weight > 1) {
        throw new Error(`Invalid predictive weight component for ${regime}`);
      }
      sum += weight;
    }
    if (Math.abs(sum - 1) > SUM_TOLERANCE) {
      throw new Error(`Predictive weight components are not normalized for ${regime}`);
    }
  }
  return value as Weights;
}

function generationsDirectory(root: string): string {
  const directory = path.join(root, 'generations');
  if (!lstatSync(directory).isDirectory()) {
    throw new Error('Predictive weight generations require a real, non-symlink directory');
  }
  return directory;
}

function digest(bytes: Buffer): string {
  return createHash('sha256').update(bytes).digest('hex');
}

function readGeneration({ root, pinnedSha256 }: StateLocation): ResolvedWeights {
  const descriptor = parseDescriptor(readRegularFile(path.join(root, 'current.json')));
  if (pinnedSha256 && descriptor.sha256 !== pinnedSha256) {
    throw new Error('Predictive weight generation differs from the independent deployment pin');
  }
  const filename = path.join(generationsDirectory(root), `${descriptor.sha256}.json`);
  const bytes = readRegularFile(filename);
  if (bytes.length !== descriptor.bytes || digest(bytes) !== descriptor.sha256) {
    throw new Error('Predictive weight generation bytes do not match the descriptor');
  }
  const weights = parseWeights(bytes, descriptor.version);
  if (weights._metadata.recalibration?.previousSha256 !== descriptor.previousSha256) {
    throw new Error('Predictive weight descriptor does not match the generation ancestry');
  }
  return { descriptor, filename, weights, held: Boolean(pinnedSha256) };
}

/** Read the one generation selected by this operation's descriptor. */
export function readPredictiveWeights({ requireActive = false } = {}): ResolvedWeights {
  const state = resolveStateLocation();
  const generation = readGeneration(state);
  if (requireActive && state.pinnedSha256) throw new PredictiveWeightsHeldError();
  return generation;
}

/** Follow only the committed, content-addressed ancestors of this verified generation. */
export function hasAppliedPredictiveSnapshot(current: ResolvedWeights, snapshotSha256: string): boolean {
  const directory = path.dirname(current.filename);
  let version = current.descriptor.version;
  let recalibration = current.weights._metadata.recalibration;
  while (recalibration) {
    if (recalibration.snapshotSha256 === snapshotSha256) return true;
    const bytes = readRegularFile(path.join(directory, `${recalibration.previousSha256}.json`));
    if (digest(bytes) !== recalibration.previousSha256 || version <= 1) {
      throw new Error('Predictive weight ancestor does not match the committed lineage');
    }
    version -= 1;
    recalibration = parseWeights(bytes, version)._metadata.recalibration;
  }
  return false;
}

function syncDirectory(directory: string): void {
  const fd = openSync(directory, constants.O_RDONLY);
  try {
    fsyncSync(fd);
  } finally {
    closeSync(fd);
  }
}

function installDurableFile(filename: string, bytes: Buffer, install: (temporary: string) => void): void {
  const temporary = path.join(path.dirname(filename), `.weights-${randomUUID()}.tmp`);
  const fd = openSync(temporary, 'wx', 0o600);
  try {
    try {
      writeFileSync(fd, bytes);
      fsyncSync(fd);
    } finally {
      closeSync(fd);
    }
    if (!readRegularFile(temporary).equals(bytes)) {
      throw new Error('Temporary predictive state bytes did not verify');
    }
    install(temporary);
    syncDirectory(path.dirname(filename));
  } finally {
    try {
      unlinkSync(temporary);
    } catch (error) {
      if (!isFsError(error, 'ENOENT')) throw error;
    }
  }
}

function publishGeneration(state: StateLocation, current: Descriptor, bytes: Buffer): ResolvedWeights {
  const descriptor = { sha256: digest(bytes), bytes: bytes.length, version: current.version + 1, previousSha256: current.sha256 };
  if (!isPositiveInteger(descriptor.version)) throw new Error('Predictive weight version cannot advance');
  if (parseWeights(bytes, descriptor.version)._metadata.recalibration?.previousSha256 !== current.sha256) {
    throw new Error('Predictive weight successor must bind its snapshot and current predecessor');
  }
  const filename = path.join(generationsDirectory(state.root), `${descriptor.sha256}.json`);
  installDurableFile(filename, bytes, temporary => {
    try {
      linkSync(temporary, filename);
    } catch (error) {
      if (!isFsError(error, 'EEXIST') || !readRegularFile(filename).equals(bytes)) throw error;
    }
  });
  const pointer = path.join(state.root, 'current.json');
  let pointerMoved = false;
  try {
    installDurableFile(pointer, Buffer.from(JSON.stringify(descriptor)), temporary => {
      renameSync(temporary, pointer);
      pointerMoved = true;
    });
    const stored = readGeneration(state);
    if (stored.descriptor.sha256 !== descriptor.sha256 || stored.descriptor.previousSha256 !== current.sha256) {
      throw new Error('Published predictive weights did not match the expected generation');
    }
    return stored;
  } catch (error) {
    if (pointerMoved) throw new PredictiveWeightsPublicationUncertainError(error);
    throw error;
  }
}

/**
 * Hold the same lock through validation, publication and the caller's audit work.
 * A lock left by a dead process requires independent recovery.
 */
export async function withPredictiveWeightsWriter<T>(
  run: (current: ResolvedWeights, publish: (bytes: Buffer) => ResolvedWeights) => T | Promise<T>,
): Promise<{ outcome: T; lockReleased: boolean }> {
  const state = resolveStateLocation();
  if (state.pinnedSha256) {
    readGeneration(state);
    throw new PredictiveWeightsHeldError();
  }
  const lock = path.join(state.root, 'writer.lock');
  try {
    mkdirSync(lock, { mode: 0o700 });
  } catch (error) {
    if (isFsError(error, 'EEXIST')) throw new PredictiveWeightsBusyError();
    throw error;
  }

  let canPublish = true;
  let execution: { outcome: T } | { error: unknown };
  let lockReleased = true;
  try {
    syncDirectory(state.root);
    const current = readGeneration(state);
    const outcome = await run(current, bytes => {
      if (!canPublish) throw new Error('Predictive weights publication requires a held writer lock and one attempt per operation');
      canPublish = false;
      return publishGeneration(state, current.descriptor, bytes);
    });
    execution = { outcome };
  } catch (error) {
    execution = { error };
  } finally {
    canPublish = false;
    try {
      rmdirSync(lock);
    } catch (error) {
      lockReleased = false;
      console.error('Predictive weights writer lock could not be released:', error);
    }
  }
  if ('error' in execution) {
    if (!lockReleased) throw new PredictiveWeightsWriterLockReleaseError(execution.error);
    throw execution.error;
  }
  return { outcome: execution.outcome, lockReleased };
}

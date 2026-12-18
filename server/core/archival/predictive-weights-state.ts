import { createHash } from 'node:crypto';
import { closeSync, constants, fstatSync, lstatSync, openSync, readFileSync, realpathSync } from 'node:fs';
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
  };
};

interface Descriptor {
  sha256: string;
  bytes: number;
  version: number;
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
  return { sha256: value.sha256, bytes: value.bytes, version: value.version };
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

/** Read the one generation selected by this operation's descriptor. */
export function readPredictiveWeights({ requireActive = false } = {}) {
  const { root, pinnedSha256 } = resolveStateLocation();
  const descriptor = parseDescriptor(readRegularFile(path.join(root, 'current.json')));
  if (pinnedSha256 && descriptor.sha256 !== pinnedSha256) {
    throw new Error('Predictive weight generation differs from the independent deployment pin');
  }

  const generations = path.join(root, 'generations');
  if (!lstatSync(generations).isDirectory()) {
    throw new Error('Predictive weight generations require a real, non-symlink directory');
  }
  const filename = path.join(generations, `${descriptor.sha256}.json`);
  const bytes = readRegularFile(filename);
  if (bytes.length !== descriptor.bytes || createHash('sha256').update(bytes).digest('hex') !== descriptor.sha256) {
    throw new Error('Predictive weight generation bytes do not match the descriptor');
  }
  const weights = parseWeights(bytes, descriptor.version);
  if (requireActive && pinnedSha256) throw new PredictiveWeightsHeldError();
  return { descriptor, filename, weights };
}

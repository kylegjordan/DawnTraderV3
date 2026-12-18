/**
 * ══════════════════════════════════════════════════════════════════════════════
 * Directive 11.7D — Canonical Predictive-Weight Recalibration Script
 * ══════════════════════════════════════════════════════════════════════════════
 * 
 * Phase: 11.7 | Series: Predictive Learning Feedback Loop
 * Dependencies: 11.7B (Telemetry Aggregation), 11.7C (Dynamic ROI Thresholding)
 * Implements: Empirical recalibration of canonical predictive-learning weights
 * Source Isolation: "VTS" only
 * Schema Version: predictive-weights/v1.1
 * 
 * Purpose:
 * Automatically recalibrate DawnTrader's canonical predictive-learning weight
 * vectors using rolling 7-day empirical performance from VTS telemetry.
 * Applies exponential smoothing (α = 0.6) with full audit controls.
 * 
 * Governance: Directive 11.7D
 * ══════════════════════════════════════════════════════════════════════════════
 */

import fs from "fs";
import path from "path";
import crypto from "crypto";
import { CANONICAL_REGIMES, type CanonicalRegimeType } from "../config/canonical-regime-strategy-map";
import {
  PredictiveWeightsBusyError,
  PredictiveWeightsHeldError,
  PredictiveWeightsPublicationUncertainError,
  PredictiveWeightsWriterLockReleaseError,
  hasAppliedPredictiveSnapshot,
  readPredictiveWeights,
  withPredictiveWeightsWriter,
  type WeightVector,
} from "../core/archival/predictive-weights-state";
import { safeWriteJSON } from "../utils/logging";

const MANIFEST_PATH = "logs/telemetry/regime_performance_manifest.json";
const HISTORY_PATH = "logs/telemetry/recalibration_history.json";
const SYSTEM_EVENTS_LOG = "logs/system_events.log";
const ALPHA = 0.6;

interface RegimeMetrics {
  winRate?: number;
  avgPnL?: number;
  skipRatio?: number;
  count?: number;
}

interface TelemetrySnapshot {
  [regime: string]: {
    [strategy: string]: RegimeMetrics;
  };
}

interface ManifestEntry {
  filename: string;
  totalProcessed: number;
  regimes: number;
  version: number;
  timestamp: string;
  frictionAware?: boolean;
}

interface RecalibrationHistoryEntry {
  timestamp: string;
  version: number;
  regimes: number;
  checksum: string;
  lastSuccessfulRun: string;
  sha256?: string;
}

type Generation = ReturnType<typeof readPredictiveWeights>;
type PublicationOutcome = "committed" | "unchanged" | "recovered" | "already_applied";
type GenerationIdentity = Pick<Generation["descriptor"], "sha256" | "version">;
type EventLogReceipt = { eventLogFailures?: GenerationIdentity[] };
type PublicationReceipt = EventLogReceipt & { historyPending: boolean };

export type RecalibrationResult =
  | (PublicationReceipt & {
    outcome: PublicationOutcome;
    version: number;
    sha256: string;
    filename: string;
    bytes: number;
    lastRun: string | null;
    regimes: number;
    checksum: string;
    writerLockReleased?: false;
  })
  | (EventLogReceipt & { outcome: "held" | "busy" | "invalid" | "publication_unknown"; message: string; writerLockReleased?: false });

export function reportRecalibrationResult(result: RecalibrationResult) {
  const outcome = "message" in result ? result.message : result.historyPending
    ? `Predictive weight generation v${result.version} is published, but its history receipt is pending`
    : result.outcome === "already_applied"
    ? `VTS snapshot already applied; current predictive weight generation is v${result.version}`
    : `Predictive weights ${result.outcome} at generation v${result.version}`;
  const details = result.eventLogFailures?.map(({ version, sha256 }) =>
    `Event log append failed for generation v${version} (sha256:${sha256})`
  ) ?? [];
  if (result.writerLockReleased === false) details.push("Writer lock release failed");
  return { ...result, ok: !("message" in result), message: [outcome, ...details].join(". ") };
}

function loadLatestSnapshot(): { snapshot: TelemetrySnapshot; sha256: string } {
  if (!fs.existsSync(MANIFEST_PATH)) {
    throw new Error("[11.7D] Telemetry manifest not found.");
  }

  const manifest: ManifestEntry[] = JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8"));
  if (!manifest?.length) {
    throw new Error("[11.7D] Telemetry manifest empty.");
  }

  const latest = manifest[manifest.length - 1];
  const snapshotPath = path.join("logs/telemetry", latest.filename);
  
  if (!fs.existsSync(snapshotPath)) {
    throw new Error(`[11.7D] Telemetry snapshot not found: ${snapshotPath}`);
  }
  
  const bytes = fs.readFileSync(snapshotPath);
  const snapshot: TelemetrySnapshot = JSON.parse(bytes.toString("utf8"));
  if (!snapshot || Object.keys(snapshot).length < 3) {
    throw new Error("[11.7D] Invalid or empty telemetry snapshot.");
  }
  
  console.log(`[11.7D] Loaded telemetry snapshot: ${latest.filename} (${Object.keys(snapshot).length} regimes)`);
  return { snapshot, sha256: crypto.createHash("sha256").update(bytes).digest("hex") };
}

function computeNormalizedWeights(
  metrics: TelemetrySnapshot, 
  prev: Partial<Record<string, WeightVector>>,
): Record<string, WeightVector> {
  const weightMap: Record<string, WeightVector> = {};
  
  for (const regime of Object.keys(metrics)) {
    if (regime.startsWith("_")) continue;
    
    const strategies = metrics[regime];
    const acc = { momentum: 0, volatility: 0, trend: 0 };
    let count = 0;

    for (const strategy of Object.keys(strategies)) {
      const perf = strategies[strategy];
      
      if (perf.avgPnL == null || perf.skipRatio == null) {
        console.warn(`[11.7D] Missing metrics in regime ${regime}/${strategy}`);
      }
      
      acc.momentum += perf.winRate ?? 0;
      acc.volatility += Math.abs(perf.avgPnL ?? 0);
      acc.trend += 1 - (perf.skipRatio ?? 0);
      count++;
    }

    for (const k of Object.keys(acc) as Array<keyof typeof acc>) {
      acc[k] = Math.max(acc[k] / Math.max(count, 1), 0);
    }

    let total = Object.values(acc).reduce((a, b) => a + b, 0);
    if (!Number.isFinite(total) || total <= 0) {
      acc.momentum = acc.volatility = acc.trend = 0.33;
      total = 1;
    }

    for (const k of Object.keys(acc) as Array<keyof typeof acc>) {
      acc[k] = +(acc[k] / total).toFixed(3);
    }

    const prevWeights = prev[regime];
    if (prevWeights) {
      for (const k of Object.keys(acc) as Array<keyof typeof acc>) {
        acc[k] = +(ALPHA * acc[k] + (1 - ALPHA) * prevWeights[k]).toFixed(3);
      }
    }
    
    weightMap[regime] = acc;
  }
  
  return weightMap;
}

function computeChecksum(data: unknown): string {
  const rounded = JSON.stringify(data, (k, v) =>
    typeof v === 'number' ? +v.toFixed(3) : v
  );
  return crypto.createHash("sha1").update(rounded).digest("hex").slice(0, 8);
}

function readHistory(): RecalibrationHistoryEntry[] {
  try {
    const entries: unknown = JSON.parse(fs.readFileSync(HISTORY_PATH, "utf8"));
    if (!Array.isArray(entries)) throw new Error("Predictive recalibration history is not an array");
    return entries;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

function generationVectors(generation: Generation): Record<string, WeightVector> {
  const regimes = Object.keys(generation.weights).filter(key => !key.startsWith("_")) as CanonicalRegimeType[];
  return Object.fromEntries(regimes.map(regime => [regime, generation.weights[regime]]));
}

function matchingHistory(generation: Generation, history: RecalibrationHistoryEntry[]) {
  return history.findLast(entry =>
    entry?.sha256 === generation.descriptor.sha256 && entry.version === generation.descriptor.version
  );
}

function recordHistory(generation: Generation, history: RecalibrationHistoryEntry[], checksum: string): PublicationReceipt {
  const { sha256, version } = generation.descriptor;
  const timestamp = generation.weights._metadata.updatedAt;
  const entry = { timestamp, version, regimes: CANONICAL_REGIMES.length, checksum, sha256, lastSuccessfulRun: timestamp };
  try {
    if (!safeWriteJSON(HISTORY_PATH, [...history, entry])) return { historyPending: true };
  } catch (error) {
    console.error("[11.7D] Published generation history still pending:", error);
    return { historyPending: true };
  }
  history.push(entry);
  try {
    fs.appendFileSync(
      SYSTEM_EVENTS_LOG,
      `[${timestamp}][11.7D] Canonical weights updated v${version} checksum:${checksum} sha256:${sha256}\n`,
    );
  } catch (error) {
    console.error("[11.7D] Generation recorded in history but event log append failed:", error);
    return { historyPending: false, eventLogFailures: [{ version, sha256 }] };
  }
  return { historyPending: false };
}

function result(
  outcome: PublicationOutcome,
  generation: Generation,
  lastRun: string | null,
  checksum: string,
  receipt: PublicationReceipt = { historyPending: false },
): Extract<RecalibrationResult, { outcome: PublicationOutcome }> {
  const { descriptor, filename } = generation;
  return {
    outcome, version: descriptor.version, sha256: descriptor.sha256, filename,
    bytes: descriptor.bytes, lastRun, regimes: CANONICAL_REGIMES.length,
    checksum, ...receipt,
  };
}

export async function recalibratePredictiveWeights(): Promise<RecalibrationResult> {
  let recovered: PublicationReceipt | undefined;
  try {
    const { outcome, lockReleased } = await withPredictiveWeightsWriter((current, publish) => {
      const history = readHistory();
      const currentReceipt = matchingHistory(current, history);
      const previous = generationVectors(current);
      const currentChecksum = computeChecksum(previous);
      if (current.descriptor.previousSha256 && !currentReceipt) {
        // The current pointer moved on a previous call. Repair its receipt
        // before any further smoothing, even if the latest snapshot changed.
        recovered = recordHistory(current, history, currentChecksum);
        if (recovered.historyPending) return result("recovered", current, null, currentChecksum, recovered);
      }
      const lastRun = recovered ? current.weights._metadata.updatedAt : currentReceipt?.timestamp ?? null;
      const { snapshot, sha256: snapshotSha256 } = loadLatestSnapshot();
      if (hasAppliedPredictiveSnapshot(current, snapshotSha256)) {
        return result(recovered ? "recovered" : "already_applied", current, lastRun, currentChecksum, recovered);
      }
      const newWeights = computeNormalizedWeights(snapshot, previous);
      if (Object.keys(newWeights).length === CANONICAL_REGIMES.length && CANONICAL_REGIMES.every(regime =>
        newWeights[regime]?.momentum === previous[regime].momentum
        && newWeights[regime]?.volatility === previous[regime].volatility
        && newWeights[regime]?.trend === previous[regime].trend
      )) {
        return result(recovered ? "recovered" : "unchanged", current, lastRun, currentChecksum, recovered);
      }

      const output = {
        ...newWeights,
        _schema: "predictive-weights/v1.1",
        _metadata: {
          version: current.descriptor.version + 1,
          source: "VTS",
          updatedAt: new Date().toISOString(),
          method: "empirical-recalibration",
          windowDays: 7,
          smoothingAlpha: ALPHA,
          metricMapping: { momentum: "winRate", volatility: "abs(avgPnL)", trend: "1 - skipRatio" },
          recalibration: { snapshotSha256, previousSha256: current.descriptor.sha256 },
        },
      };
      // Prepare the audit checksum before moving the pointer. The publisher separately verifies the full bytes.
      const checksum = computeChecksum(newWeights);
      const published = publish(Buffer.from(JSON.stringify(output, null, 2)));
      const receipt = recordHistory(published, history, checksum);
      if (recovered?.eventLogFailures) {
        receipt.eventLogFailures = [...recovered.eventLogFailures, ...(receipt.eventLogFailures ?? [])];
      }
      return result("committed", published, receipt.historyPending ? null : published.weights._metadata.updatedAt, checksum, receipt);
    });
    return lockReleased ? outcome : { ...outcome, writerLockReleased: false };
  } catch (failure) {
    const lockReleaseFailed = failure instanceof PredictiveWeightsWriterLockReleaseError;
    const error = lockReleaseFailed ? failure.cause : failure;
    const message = error instanceof Error ? error.message : String(error);
    if (error instanceof PredictiveWeightsHeldError) return { outcome: "held", message };
    if (error instanceof PredictiveWeightsBusyError) return { outcome: "busy", message };
    const reportingFaults: EventLogReceipt & { writerLockReleased?: false } = {};
    if (recovered?.eventLogFailures) reportingFaults.eventLogFailures = recovered.eventLogFailures;
    if (lockReleaseFailed) reportingFaults.writerLockReleased = false;
    if (error instanceof PredictiveWeightsPublicationUncertainError) return { outcome: "publication_unknown", message, ...reportingFaults };
    console.error("[11.7D][Error]", error);
    return { outcome: "invalid", message, ...reportingFaults };
  }
}

export function getRecalibrationStatus(generation = readPredictiveWeights()) {
  const { descriptor, filename } = generation;
  const history = readHistory();
  const checksum = computeChecksum(generationVectors(generation));
  const exact = matchingHistory(generation, history);
  // A pre-adoption history entry provides a historical timestamp, not a byte receipt.
  const legacy = descriptor.previousSha256 ? undefined : history.findLast(entry =>
    entry?.version === descriptor.version && entry.checksum === checksum
  );
  return {
    lastRun: (exact ?? legacy)?.timestamp ?? null,
    version: descriptor.version,
    regimes: CANONICAL_REGIMES.length,
    checksum,
    sha256: descriptor.sha256,
    descriptor,
    held: generation.held,
    filename,
    bytes: descriptor.bytes,
    historyPending: Boolean(descriptor.previousSha256 && !exact),
  };
}

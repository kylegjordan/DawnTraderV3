/**
 * B-EXIT-TICKER-LEG-ADAPTER-SIDES OBJ-3, P7 (pre-audit §I r2; Langston APPROVED 1586753193654751336).
 *
 * WHAT THIS IS FOR: the frozen keep-or-fix rule (options paper r2 §4.2) needs R, the round trip of a
 * crypto REST ticker request. No instrument recorded it (pre-audit F9).
 *
 * ⛔ TWO OF THE FOUR REST SIDE WRITERS ARE INSTRUMENTED, AND THE SNAPSHOT SAYS SO (Langston Step-4 C-1,
 * the same narrowing he made for `restReceiptOrdering`, #1146). Four REST writers stamp sides into the
 * price cache: `rest_poller`, `rest_batch`, `rest_adapter`, `rest_engine` (`price-cache.ts`). Only
 * `rest_poller` and `rest_adapter` are instrumented here, because only they appear on clean-regime
 * ticker-leg walks (pre-audit §H, re-derived by Langston 1586719406451597384). `rest_batch` and
 * `rest_engine` are UNGRADED: their absence from `writers` is not a zero.
 *
 * ⛔ `flightHist` IS OVER `rSamples`, NOT OVER `polls` (Langston Step-4 C-3). A send that ends as
 * `sentFailed` (an HTTP error, an error body, an empty result, an invalid price, a throw) records NO
 * duration anywhere, so a venue answering errors slowly is invisible to R. Only the counts say how
 * much of `polls` the histogram covers. (`neverSent` differs: the poller's `safeFetch` bounds its wait
 * at about 5 s by construction.) This module COUNTS ONLY: it changes no stamp, no ceiling,
 * no refusal and no decision. The stamps the writers put into the cache are exactly as before.
 *
 * ⛔ THE POLL IS COUNTED AT THE SEND INSTANT, NOT AT COMPLETION (Langston C-1). A request that hangs
 * (the poller's `fetch` has no timeout, `server/exchanges/kraken/kraken.ts:188`) produces no R sample
 * and no throw; counting at send is what makes it visible, as
 *   neverReturned = polls − (rSamples + sentFailed).
 * Every send ends as exactly ONE of: an R sample (the response was processed to the write step), a
 * sent-and-failed (it ended without reaching the write step), or it is still in flight. A send that
 * never happened is not a poll: the poller's rate-budget refusal (`price-cache.ts` `safeFetch`) is
 * counted as `neverSent`, apart, and so is the adapter's rate-limiter refusal (Langston Step-4 C-2:
 * without it the adapter's `neverSent` was a zero that measured nothing). The poller is one request at a time, so 1 in flight is normal
 * mid-request; a residual that grows is the finding.
 *
 * ⛔ R'S UNIT IS ONE REST REQUEST, NOT ONE SYMBOL (Langston C-2). One poller request covers up to 100
 * pairs. `distinctRestPairs` is the union of pairs the R samples covered — context, never a
 * denominator. Pair names are each writer's own REST query names, so the two writers' sets are not
 * comparable with each other.
 *
 * ⛔ BUCKETS ARE HALF-OPEN `[lower, edge)` (Langston attack 1). "R under 100 ms" is the sum of the
 * buckets below the 100 edge, read off counts with nothing to interpolate; the top bucket
 * `gte<last>` holds everything at or above the last edge. `rest_adapter` aborts at 5 s
 * (`live-pricing-adapter.ts`, `AbortSignal.timeout(5000)`), so its `gte5000` bucket is a
 * near-structural zero and a non-zero there is itself a finding.
 *
 * The counters are cumulative for one boot. API callers can difference two snapshots from that boot.
 * KD-285 adds hourly and shutdown receipts on stderr so the grade can cover multiple boots of the
 * same build. Within a boot, use boundary deltas or the last complete snapshot; do not sum hourly
 * snapshots of the same boot.
 *
 * Durations use the monotonic clock (`performance.now()`), so a wall-clock step cannot appear as R.
 */

import { writeSync } from 'node:fs';
import { bootId, buildSha } from '../../core/process-identity.js';
import { registerShutdownFlush } from '../../core/observability/shutdown-flush-registry.js';

export type RestRttWriter = 'rest_poller' | 'rest_adapter';

const WRITERS: readonly RestRttWriter[] = ['rest_poller', 'rest_adapter'];

/** Bucket edges in ms. Half-open `[lower, edge)`; see the header. The 25 ms edge is Langston's (attack 1). */
export const REST_RTT_EDGES_MS: readonly number[] = [25, 50, 100, 250, 500, 1_000, 2_000, 5_000];

/** The bucket label for a duration: `lt25`, `25-50`, …, `2000-5000`, `gte5000`. */
export function restRttBucket(ms: number): string {
  const edges = REST_RTT_EDGES_MS;
  if (ms < edges[0]) return `lt${edges[0]}`;
  for (let i = 1; i < edges.length; i++) {
    if (ms < edges[i]) return `${edges[i - 1]}-${edges[i]}`;
  }
  return `gte${edges[edges.length - 1]}`;
}

function emptyHist(): Record<string, number> {
  const h: Record<string, number> = { [`lt${REST_RTT_EDGES_MS[0]}`]: 0 };
  for (let i = 1; i < REST_RTT_EDGES_MS.length; i++) h[`${REST_RTT_EDGES_MS[i - 1]}-${REST_RTT_EDGES_MS[i]}`] = 0;
  h[`gte${REST_RTT_EDGES_MS[REST_RTT_EDGES_MS.length - 1]}`] = 0;
  return h;
}

interface WriterState {
  polls: number;
  neverSent: number;
  sentFailed: number;
  rSamples: number;
  flightHist: Record<string, number>;
  maxFlightMs: number;
  queueSamples: number;
  queueHist: Record<string, number>;
  maxQueueMs: number;
  pairs: Set<string>;
}

function emptyWriter(): WriterState {
  return {
    polls: 0, neverSent: 0, sentFailed: 0, rSamples: 0,
    flightHist: emptyHist(), maxFlightMs: 0,
    queueSamples: 0, queueHist: emptyHist(), maxQueueMs: 0,
    pairs: new Set(),
  };
}

const _state = new Map<RestRttWriter, WriterState>(WRITERS.map(w => [w, emptyWriter()]));
let _startedAtMs = Date.now();

/** One send. Settling it twice is a no-op, so every exit path may settle it without double counting. */
export interface RestRttTicket {
  readonly writer: RestRttWriter;
  readonly sentAtMono: number;
  settled: boolean;
}

/**
 * Count a poll at its send instant. Call it as the LAST thing before the request goes out.
 * `queuedAtMono`, when given, is the monotonic instant the caller began waiting for a send slot
 * (the poller's `safeFetch` call), and its wait is recorded in the queue histogram.
 */
export function restRttSend(writer: RestRttWriter, queuedAtMono?: number): RestRttTicket {
  const s = _state.get(writer)!;
  const now = performance.now();
  s.polls++;
  if (queuedAtMono !== undefined) {
    const wait = Math.max(0, now - queuedAtMono);
    s.queueSamples++;
    s.queueHist[restRttBucket(wait)]++;
    if (wait > s.maxQueueMs) s.maxQueueMs = wait;
  }
  return { writer, sentAtMono: now, settled: false };
}

/** The response was processed to the write step. Records one R sample and the pairs it covered. */
export function restRttOk(ticket: RestRttTicket, pairs: Iterable<string>): void {
  if (ticket.settled) return;
  ticket.settled = true;
  const s = _state.get(ticket.writer)!;
  const r = Math.max(0, performance.now() - ticket.sentAtMono);
  s.rSamples++;
  s.flightHist[restRttBucket(r)]++;
  if (r > s.maxFlightMs) s.maxFlightMs = r;
  for (const p of pairs) s.pairs.add(p);
}

/** The send ended without reaching the write step (throw, abort, HTTP error, error body, empty or invalid result). */
export function restRttFailed(ticket: RestRttTicket | null): void {
  if (!ticket || ticket.settled) return;
  ticket.settled = true;
  _state.get(ticket.writer)!.sentFailed++;
}

/** The request was refused before it was sent (the poller's rate budget, or the adapter's rate limiter). Not a poll. */
export function restRttNeverSent(writer: RestRttWriter): void {
  _state.get(writer)!.neverSent++;
}

export interface RestRttWriterSnapshot {
  polls: number;
  rSamples: number;
  sentFailed: number;
  neverReturned: number;
  neverSent: number;
  flightHist: Record<string, number>;
  maxFlightMs: number;
  distinctRestPairs: number;
  queueSamples: number;
  queueHist: Record<string, number>;
  maxQueueMs: number;
}

export interface RestRttSnapshot {
  buildSha: string | null;
  bootId: string;
  pid: number;
  startedAtMs: number;
  capturedAtMs: number;
  sinceMs: number;
  edgesMs: number[];
  bucketConvention: string;
  unitOfObservation: string;
  writersGraded: string;
  flightCoverage: string;
  writers: Record<RestRttWriter, RestRttWriterSnapshot>;
}

/** Copies only — nothing in the snapshot aliases live state. */
export function getRestRtt(nowMs: number = Date.now()): RestRttSnapshot {
  const writers = {} as Record<RestRttWriter, RestRttWriterSnapshot>;
  for (const w of WRITERS) {
    const s = _state.get(w)!;
    writers[w] = {
      polls: s.polls,
      rSamples: s.rSamples,
      sentFailed: s.sentFailed,
      neverReturned: s.polls - (s.rSamples + s.sentFailed),
      neverSent: s.neverSent,
      flightHist: { ...s.flightHist },
      maxFlightMs: Math.round(s.maxFlightMs),
      distinctRestPairs: s.pairs.size,
      queueSamples: s.queueSamples,
      queueHist: { ...s.queueHist },
      maxQueueMs: Math.round(s.maxQueueMs),
    };
  }
  return {
    buildSha,
    bootId,
    pid: process.pid,
    startedAtMs: _startedAtMs,
    capturedAtMs: nowMs,
    sinceMs: nowMs - _startedAtMs,
    edgesMs: [...REST_RTT_EDGES_MS],
    bucketConvention: '[lower, edge) half-open; the last bucket holds values at or above the last edge',
    unitOfObservation: 'one REST request; a poller request covers up to 100 pairs; distinctRestPairs is the union covered, never a denominator',
    writersGraded: 'rest_poller and rest_adapter of the four REST side writers; rest_batch and rest_engine are ungraded, not zero',
    flightCoverage: 'flightHist and maxFlightMs cover rSamples only; a sentFailed send records no duration',
    writers,
  };
}

function writeRestRttSnapshot(reason: 'hourly' | 'shutdown'): void {
  const snapshot = getRestRtt();
  const line = Buffer.from(`[REST-RTT][SNAPSHOT] ${JSON.stringify({ reason, ...snapshot })}\n`);
  try {
    // A single synchronous write: shutdown exits immediately after flushing.
    if (writeSync(2, line) !== line.length) {
      console.error(`[REST-RTT][SNAPSHOT_FAILED] ${reason} short write at ${snapshot.capturedAtMs}`);
    }
  } catch (error) {
    console.error(`[REST-RTT][SNAPSHOT_FAILED] ${reason} at ${snapshot.capturedAtMs}:`, error);
  }
}

/** Called once by the server at startup. The timer does not keep the process alive. */
export function startRestRttSnapshotLogging(): void {
  const timer = setInterval(() => writeRestRttSnapshot('hourly'), 60 * 60 * 1000);
  timer.unref();
  registerShutdownFlush('rest-rtt', () => {
    clearInterval(timer);
    writeRestRttSnapshot('shutdown');
  });
}

/** Tests only. */
export function _resetRestRttForTests(startedAtMs: number = Date.now()): void {
  for (const w of WRITERS) _state.set(w, emptyWriter());
  _startedAtMs = startedAtMs;
}

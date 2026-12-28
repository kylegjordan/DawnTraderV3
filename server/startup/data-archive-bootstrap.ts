/**
 * B70 Step 3.x — Data Archive Bootstrap
 *
 * One-shot startup wiring for the B70 data-archive layer. Called LAST in the
 * startup sequence (after tradingStateSync + run-mode controller + module-
 * constants resolver are all up).
 *
 * Order of operations:
 *  1. Refresh archive-config cache (reads 11 module_constants once)
 *  2. Apply queue-max from config to the batch writer
 *  3. Register all 4 archiver tables
 *  4. Start the periodic config refresh (60s)
 *  5. Start the batch-writer flush timer (5s)
 *
 * After this returns, archiver hooks throughout the codebase can call
 * `archivePairScan()` / `archiveSignalEval()` / `archiveExitDecision()` /
 * `archiveMacroSnapshot()` as fire-and-forget side effects.
 */

import {
  startArchiveBatchWriter,
  setQueueMax,
  drainArchiveBatchWriterForShutdown,
  untilDeadline,
  B70_PAGE_RESERVE_MS,
  type ArchiveShutdownResidue,
} from '../services/data-archive/archive-batch-writer.js';
import {
  startArchiveConfigRefresh,
  getArchiveConfig,
} from '../services/data-archive/archive-config.js';
import { ensureMacroArchiverRegistered } from '../services/data-archive/macro-feed-archiver.js';
import { ensurePairScanArchiverRegistered } from '../services/data-archive/pair-scan-archiver.js';
import { ensureSignalEvalArchiverRegistered } from '../services/data-archive/signal-eval-archiver.js';
import { ensureExitDecisionArchiverRegistered } from '../services/data-archive/exit-decision-archiver.js';
import { registerSwitchOnEvidenceSink } from '../services/data-archive/switch-on-evidence-sink.js';
import { primeArchiveIdAllocator } from '../services/data-archive/archive-id-allocator.js';
import { startRefusalCaptureLedger, closeRefusalCaptureLedgerForShutdown } from '../services/data-archive/refusal-capture.js';
import { startOutcomeCorpusLedger, closeOutcomeCorpusLedgerForShutdown } from '../services/data-archive/outcome-corpus-ledger.js';
import { startRefusalOutcomeResolver } from '../services/data-archive/refusal-outcome-resolver.js';

let started = false;

export async function bootstrapDataArchive(): Promise<void> {
  if (started) return;
  try {
    // 1+4: refresh config + start periodic refresh
    await startArchiveConfigRefresh();

    // 2: apply queue-max
    const cfg = getArchiveConfig();
    setQueueMax(cfg.archiveWriterQueueMax);

    // 3: register all 4 partitioned archive tables
    ensureMacroArchiverRegistered();
    ensurePairScanArchiverRegistered();
    ensureSignalEvalArchiverRegistered(); // B-NEW-53: also registers signal_eval_provenance
    ensureExitDecisionArchiverRegistered();
    registerSwitchOnEvidenceSink(); // B-EVIDENCE-SINK: the 3 switch-on behavioral proofs

    // B-NEW-53: prime the archive-id block allocator so the first xStock
    // decisions get a provenance link id without a hot-path DB round-trip.
    primeArchiveIdAllocator();

    // 5: start the flush timer
    startArchiveBatchWriter();

    // B-NETEV-REFUSAL-INSTRUMENT (row 152, P-5): the per-minute refusal-capture ledger. After the sinks
    // register, so its outcome listeners attach to tables the writer knows.
    startRefusalCaptureLedger();

    // B-OUTCOME-CORPUS-CAPTURE (row 103, P4e): the per-minute capture ledger for exit records and closed-trade at-open
    // merges. Same placement and reason as the refusal ledger above: its listener attaches to exit_decision_archive.
    startOutcomeCorpusLedger();

    // B-NETEV-REFUSAL-INSTRUMENT (row 152, P-6): the outcome resolver. Its first pass runs 10 minutes after start,
    // then every 6 hours; it reads the refusal rows the writer above flushes and freezes each final outcome once.
    startRefusalOutcomeResolver();

    started = true;
    console.log(
      `[B70] data-archive bootstrap complete (` +
        `pair_scan=${cfg.pairScanEnabled}, signal_eval=${cfg.signalEvalEnabled}, ` +
        `pre_filter=${cfg.signalEvalPreFilterEnabled}, exit=${cfg.exitDecisionEnabled}, ` +
        `macro=${cfg.macroFeedEnabled}, queueMax=${cfg.archiveWriterQueueMax})`,
    );
  } catch (err) {
    console.error(
      `[B70] data-archive bootstrap failed:`,
      err instanceof Error ? err.message : err,
    );
    // Do not throw — server start must not be blocked by archive layer.
  }
}

/**
 * B-ARCHIVE-WRITER-LIFECYCLE row 119 P7-P9 (OBJ-5): the data-archive layer's shutdown, called once by the shutdown
 * handler with an absolute deadline. This module owns the layer's start, so it owns its stop; the writer cannot import
 * the capture ledgers itself (they import the writer). Order, inside the B70 budget row:
 *  1. the B70 writer drains, reports its residue and writes its stderr line (it stops waiting at
 *     `deadlineAt - (B70_LEDGER_CLOSE_RESERVE_MS + B70_PAGE_RESERVE_MS)`);
 *  2. both capture ledgers close their open minutes, raced to `deadlineAt - B70_PAGE_RESERVE_MS`, so the residue the
 *     drain just reported is in the rows they write;
 *  3. only if rows were lost or indeterminate, one page (dedupe `b70-archive-shutdown-residue`, resolve-only), raced to
 *     `deadlineAt`. That leg is DECLARED, not enforced: the alert store's write is synchronous.
 * Never throws: a throw here would reach the handler's catch and be logged as an xStock lifecycle failure.
 */
export async function shutdownDataArchive(deadlineAt: number): Promise<void> {
  try {
    const residue = await drainArchiveBatchWriterForShutdown(deadlineAt);
    const ledgerDeadlineAt = deadlineAt - B70_PAGE_RESERVE_MS;
    await Promise.all([
      closeRefusalCaptureLedgerForShutdown(ledgerDeadlineAt),
      closeOutcomeCorpusLedgerForShutdown(ledgerDeadlineAt),
    ]);
    if (residue.certain + residue.indeterminate > 0) {
      await untilDeadline(raiseShutdownResiduePage(residue), deadlineAt);
    }
  } catch (err) {
    console.error(`[B70][ARCH][SHUTDOWN] data-archive shutdown error: ${err instanceof Error ? err.message : String(err)}`);
  }
}

async function raiseShutdownResiduePage(residue: ArchiveShutdownResidue): Promise<void> {
  try {
    const perTable = Object.entries(residue.tables)
      .filter(([, t]) => t.certain + t.indeterminate > 0)
      .map(([n, t]) => `${n} ${t.certain} not sent${t.indeterminate > 0 ? `, ${t.indeterminate} in a statement still running (indeterminate: they may have landed)` : ''}`)
      .join('; ');
    const { addAlert } = await import('../services/system-alerts.js');
    await addAlert({
      triggers_at: new Date(),
      category: 'breakage',
      severity: 'warning',
      title: `B70 archive writer exited with ${residue.certain + residue.indeterminate} rows unwritten`,
      body: `The shutdown drain ${residue.deadlineReached ? 'reached its deadline' : 'finished'} with rows it could not write: `
        + `${perTable}. They were reported to the capture ledgers as lost (cause shutdown, or shutdown_indeterminate for `
        + `rows that may have landed), so the ledgers' last minutes read incomplete rather than silently short. `
        + `${residue.written} rows were written during the drain and ${residue.refused} offered after intake closed were refused. `
        + `RESOLVE this alert (never acknowledge it) once the cause is understood; while it is unresolved the next `
        + `restart's residue does not raise it again. Routing: the System Impact Map's B70 archive writer entry `
        + `(B-ARCHIVE-WRITER-LIFECYCLE row 119). Owner CC-C.`,
      metadata: { ...residue, source: 'b70-archive-shutdown-drain', batch: 'B-ARCHIVE-WRITER-LIFECYCLE' },
      dedupe_key: 'b70-archive-shutdown-residue',
    });
  } catch (e) {
    console.error('[B70][ARCH][SHUTDOWN] FAILED TO RAISE the residue alert:', e instanceof Error ? e.message : e);
  }
}

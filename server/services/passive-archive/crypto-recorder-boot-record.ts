/**
 * B-RECORDER-BOOT-SET (row 118, #1072) — the crypto recorder's boot record.
 *
 * One row in crypto_recorder_boots per process boot: the coins the crypto spot recorder started with, so its population
 * at any past instant can be rebuilt as "the latest boot, then each refresh run's dropped and added"
 * (scripts/crypto-recorder-population.sql). Before this, every restart broke that chain (pre-audit §3.5: 6 of 6 restart
 * days left a residual, 20 of 20 quiet days none).
 *
 * Contract (pre-audit P2-P4, Langston Step-2 conditions 1-3):
 *   - written once per boot, from startCryptoSpotArchiver (started / empty / not_started start_threw) or from the
 *     bootstrap when crypto capture is disabled (not_started capture_disabled);
 *   - AWAITED, so the refresh cron (registered after the archiver's start settles) can never write a run row before its
 *     boot's record; bounded by BOOT_RECORD_WRITE_CEILING_MS so a slow database cannot stall capture;
 *   - FAIL-OPEN and visible: a failed or timed-out write never stops capture; it logs one error line carrying the count,
 *     the sha256 and the list, and raises one warning alert per boot (dedupe key carries this boot's id);
 *   - never throws.
 * A ceiling is not a cancel: a write that lands after the ceiling still lands, which is why the timeout alert says
 * "check the table" rather than "failed". The raced write carries its own .catch, so a rejection after the ceiling is
 * logged here instead of reaching the unhandled-rejection backstop's critical page (Langston Step-2 condition 1).
 * And a write that DOES land after the ceiling resolves the timeout alert itself, chained after the raise so it can
 * never run before the row it resolves exists (Langston Step-4 F2); a 'failed' alert has no such closer by design.
 */
import { createHash } from 'node:crypto';
import { bootId as processBootId, buildSha as processBuildSha } from '../../core/process-identity.js';

/** This process's boot identity. One boot record per value (unique in the table). Since B-MEASUREMENT-BUILD-STAMP P-2
 *  it IS the process's one boot id (`process-identity.ts`), so `crypto_recorder_boots.boot_id` joins `process_boots`. */
export const CRYPTO_RECORDER_BOOT_ID = processBootId;
/** When this process started — same formula as the refresh's running_set_age_hours, so the reconstruction can match a
 *  boot row to the process start a refresh run implies. */
export const CRYPTO_RECORDER_PROCESS_STARTED_AT = new Date(Date.now() - process.uptime() * 1000);
/** A process timeout, not a behavioural knob (pre-audit P3): matches the subscribe reply timeout. */
export const BOOT_RECORD_WRITE_CEILING_MS = 15_000;

const TAG = '[B-RECORDER-BOOT-SET]';
const LOG_SYMBOLS_MAX_CHARS = 2_000;
const ALERT_BODY_SYMBOLS_MAX_CHARS = 3_000;

export type CryptoRecorderBootOutcome = 'started' | 'empty' | 'not_started';
export type CryptoRecorderNotStartedReason = 'capture_disabled' | 'start_threw';

export interface CryptoRecorderBootInput {
  outcome: CryptoRecorderBootOutcome;
  notStartedReason?: CryptoRecorderNotStartedReason | null;
  error?: string | null;
  /** The recorder's running set at boot. Must be empty unless outcome is 'started'. */
  symbols: readonly string[];
  /** Held coins below the floor that were added to the boot list. */
  pinnedExtra?: readonly string[];
  pinsReadOk?: boolean | null;
  batches?: unknown;
  floorUsd?: number | null;
  shardSize?: number | null;
  shardCount?: number | null;
  /** For 'started': captured before the first shard launched. Defaults to now. */
  bootedAt?: Date;
}

export interface CryptoRecorderBootRow {
  bootId: string;
  bootedAt: Date;
  processStartedAt: Date;
  buildSha: string | null;
  outcome: CryptoRecorderBootOutcome;
  notStartedReason: CryptoRecorderNotStartedReason | null;
  error: string | null;
  symbols: string[];
  symbolCount: number;
  symbolsSha256: string;
  pinnedExtra: string[];
  pinsReadOk: boolean | null;
  batches: unknown;
  floorUsd: number | null;
  shardSize: number | null;
  shardCount: number | null;
}

export type BootRecordResult = 'written' | 'failed' | 'timeout';

interface AlertArgs {
  triggers_at: Date;
  category: 'health_check';
  severity: 'warning';
  title: string;
  body: string;
  dedupe_key: string;
  metadata: Record<string, unknown>;
}

/** The canonical machine actor that resolves this module's own timeout alert (ALERT_ACTORS). */
export const BOOT_RECORD_ACTOR = 'crypto-recorder-boot-record';

export interface BootRecordDeps {
  insert: (row: CryptoRecorderBootRow) => Promise<void>;
  addAlert: (a: AlertArgs) => Promise<unknown>;
  /** Resolve every non-terminal alert on the key; returns the ids resolved. */
  resolveAlert: (dedupeKey: string, evidence: string) => Promise<string[]>;
  /** null when the running bundle carries no valid build identity — never invented. */
  buildSha: () => Promise<string | null>;
  log: (line: string) => void;
  error: (line: string) => void;
  ceilingMs: number;
}

const defaultDeps: BootRecordDeps = {
  // Imported lazily: this module is loaded by the archiver, which several test files import without a database.
  insert: async (row) => {
    const { db } = await import('../../db.js');
    const { cryptoRecorderBoots } = await import('../../../shared/schema.js');
    await db.insert(cryptoRecorderBoots).values(row);
  },
  addAlert: async (a) => {
    const alerts = await import('../system-alerts.js');
    return alerts.addAlert(a);
  },
  resolveAlert: async (dedupeKey, evidence) => {
    const alerts = await import('../system-alerts.js');
    return alerts.resolveAlertsByDedupeKey(dedupeKey, BOOT_RECORD_ACTOR, evidence, 'engine');
  },
  // B-MEASUREMENT-BUILD-STAMP P-4: the running process's build (one source), not the build file on disk.
  buildSha: async () => processBuildSha,
  log: (line) => console.log(line),
  error: (line) => console.error(line),
  ceilingMs: BOOT_RECORD_WRITE_CEILING_MS,
};

let testDeps: Partial<BootRecordDeps> | null = null;
/** Test seam: replace any of the dependencies; null restores the real ones. */
export function _setBootRecordDepsForTests(deps: Partial<BootRecordDeps> | null): void {
  testDeps = deps;
}

async function resolveBuildSha(deps: BootRecordDeps): Promise<string | null> {
  try {
    return await deps.buildSha();
  } catch {
    return null;
  }
}

/** The sorted, de-duplicated list and its sha256 (of the newline-joined list). */
export function bootListIdentity(symbols: readonly string[]): { sorted: string[]; sha256: string } {
  const sorted = [...new Set(symbols)].sort();
  return { sorted, sha256: createHash('sha256').update(sorted.join('\n')).digest('hex') };
}

export function buildBootRow(input: CryptoRecorderBootInput, buildSha: string | null): CryptoRecorderBootRow {
  const { sorted, sha256 } = bootListIdentity(input.symbols);
  return {
    bootId: CRYPTO_RECORDER_BOOT_ID,
    bootedAt: input.bootedAt ?? new Date(),
    processStartedAt: CRYPTO_RECORDER_PROCESS_STARTED_AT,
    buildSha,
    outcome: input.outcome,
    notStartedReason: input.outcome === 'not_started' ? (input.notStartedReason ?? null) : null,
    error: input.error ?? null,
    symbols: sorted,
    symbolCount: sorted.length,
    symbolsSha256: sha256,
    pinnedExtra: [...new Set(input.pinnedExtra ?? [])].sort(),
    pinsReadOk: input.pinsReadOk ?? null,
    batches: input.batches ?? null,
    floorUsd: input.floorUsd ?? null,
    shardSize: input.shardSize ?? null,
    shardCount: input.shardCount ?? null,
  };
}

function truncateList(list: readonly string[], maxChars: number): string {
  const joined = list.join(',');
  if (joined.length <= maxChars) return joined;
  let used = 0;
  let n = 0;
  for (const s of list) {
    if (used + s.length + 1 > maxChars) break;
    used += s.length + 1;
    n++;
  }
  return `${list.slice(0, n).join(',')} …(+${list.length - n} more)`;
}

const errText = (e: unknown) => (e instanceof Error ? e.message : String(e));

/**
 * Write this boot's record. Never throws; resolves after the write lands, fails, or hits the ceiling.
 */
export async function recordCryptoRecorderBoot(input: CryptoRecorderBootInput): Promise<BootRecordResult> {
  const deps: BootRecordDeps = { ...defaultDeps, ...(testDeps ?? {}) };
  let row: CryptoRecorderBootRow;
  try {
    row = buildBootRow(input, await resolveBuildSha(deps));
  } catch (e) {
    deps.error(`${TAG} boot record NOT built: boot_id=${CRYPTO_RECORDER_BOOT_ID} error=${errText(e)}`);
    return 'failed';
  }

  let settled = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let writeError: unknown = null;
  let result: BootRecordResult;
  let write: Promise<'written'> | null = null;
  try {
    write = Promise.resolve()
      .then(() => deps.insert(row))
      .then(() => 'written' as const);
    // Langston Step-2 condition 1: a rejection after the ceiling lands here, not on the unhandled-rejection backstop.
    write.catch((e) => {
      if (settled) {
        deps.error(`${TAG} boot record write rejected after the ${deps.ceilingMs} ms ceiling: boot_id=${row.bootId} ` +
          `error=${errText(e)} (the alert raised at the ceiling stands)`);
      }
    });
    const ceiling = new Promise<'timeout'>((resolve) => {
      timer = setTimeout(() => resolve('timeout'), deps.ceilingMs);
      timer.unref?.();
    });
    result = await Promise.race([write, ceiling]);
  } catch (e) {
    result = 'failed';
    writeError = e;
  } finally {
    settled = true;
    if (timer) clearTimeout(timer);
  }

  if (result === 'written') {
    deps.log(`${TAG} boot record written: boot_id=${row.bootId} outcome=${row.outcome}` +
      (row.notStartedReason ? `/${row.notStartedReason}` : '') +
      ` count=${row.symbolCount} sha256=${row.symbolsSha256}`);
    return result;
  }

  const why = result === 'timeout'
    ? `the write did not finish within ${deps.ceilingMs} ms (it may still land — check crypto_recorder_boots for this boot_id)`
    : `the write failed: ${errText(writeError)}`;
  deps.error(`${TAG} boot record NOT written: boot_id=${row.bootId} outcome=${row.outcome}` +
    (row.notStartedReason ? `/${row.notStartedReason}` : '') +
    ` count=${row.symbolCount} sha256=${row.symbolsSha256} reason=${result} ` +
    `symbols=${truncateList(row.symbols, LOG_SYMBOLS_MAX_CHARS)} — ${why}`);
  const alertKey = `crypto-recorder-boot-record-failed:${row.bootId}`;
  try {
    await deps.addAlert({
      triggers_at: new Date(),
      category: 'health_check',
      severity: 'warning',
      title: result === 'timeout'
        ? `Crypto recorder boot record unconfirmed (write timed out) — boot ${row.bootId.slice(0, 8)}`
        : `Crypto recorder boot record not written — boot ${row.bootId.slice(0, 8)}`,
      body: `The crypto recorder started (outcome ${row.outcome}${row.notStartedReason ? `/${row.notStartedReason}` : ''}) ` +
        `but its boot record ${result === 'timeout' ? 'was not confirmed' : 'was not written'}: ${why}. ` +
        `Capture continues. Until this process's first daily refresh (03:00 UTC, so up to ~24 hours), ` +
        `scripts/crypto-recorder-population.sql reads the PREVIOUS boot's list for instants in this process and can say OK ` +
        `over it: trust this alert's list, not that verdict, for that window. ` +
        `This alert carries the list: count ${row.symbolCount}, sha256 ${row.symbolsSha256}` +
        (row.symbols.join(',').length <= ALERT_BODY_SYMBOLS_MAX_CHARS
          ? `, symbols ${row.symbols.join(',')}.`
          : ` (the full list is in metadata.symbols).`) +
        (result === 'timeout'
          ? ` If the write lands after this alert, this alert resolves itself; if it never lands, resolve by hand with evidence once the gap is recorded.`
          : ` Resolve by hand with evidence once the gap is recorded.`),
      dedupe_key: alertKey,
      metadata: {
        batch: 'B-RECORDER-BOOT-SET', ledger: '#1072', boot_id: row.bootId, reason: result,
        outcome: row.outcome, not_started_reason: row.notStartedReason, booted_at: row.bootedAt.toISOString(),
        process_started_at: row.processStartedAt.toISOString(), build_sha: row.buildSha,
        symbol_count: row.symbolCount, symbols_sha256: row.symbolsSha256, symbols: row.symbols,
        error: result === 'failed' ? errText(writeError) : null,
      },
    });
  } catch (e) {
    // Stated residual (pre-audit §8): with the alert write also failed, the error line above is the last record.
    deps.error(`${TAG} boot record failure alert NOT raised: boot_id=${row.bootId} error=${errText(e)}`);
  }
  if (result === 'timeout' && write) {
    // Langston Step-4 F2: the ceiling did not cancel the write; if it lands, it closes its own alert. Attached only
    // after the raise above has settled, so a write landing mid-raise cannot look for the alert before it exists.
    const bootId = row.bootId;
    void write.then(async () => {
      try {
        const ids = await deps.resolveAlert(alertKey, `boot record ${bootId} landed after the ceiling`);
        deps.log(`${TAG} boot record landed after the ceiling: boot_id=${bootId} resolved=${ids.join(',') || 'none'}`);
      } catch (e) {
        deps.error(`${TAG} boot record landed after the ceiling but its alert was NOT resolved: boot_id=${bootId} ` +
          `error=${errText(e)}`);
      }
    }, () => { /* a rejection after the ceiling is logged by the .catch above; the alert stands */ });
  }
  return result;
}

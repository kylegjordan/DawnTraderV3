import { createHash, randomUUID } from 'node:crypto';
import { open, readFile, readdir, rename, unlink } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';
import { withAlertFileLock } from './system-alert-file-lock.mjs';
import { lookupArchive } from './system-alert-archive.mjs';

const UUID = /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/;
const WATCHDOG_SOURCE = 'staging-liveness-watchdog';
const WATCHDOG_KEY = /^(?:watchdog-(?:http|pm2|engine|self-fail|check-error-(?:http|pm2|engine|disk-warning|disk-critical|archival-health-ran))|server-disk-utilization-(?:warning|critical)|archival-health-not-run)$/;

function statePrefix(ledger) {
  return `${resolve(ledger)}.watchdog-`;
}

function statePath(ledger, key) {
  const hash = createHash('sha256').update(key).digest('hex');
  return `${statePrefix(ledger)}${hash}.json`;
}

async function readOptional(path) {
  try {
    return await readFile(path);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return null;
  }
}

async function syncPath(path, flags) {
  const file = await open(path, flags);
  try {
    await file.sync();
  } finally {
    await file.close();
  }
}

async function syncDirectory(path) {
  if (process.platform === 'linux') await syncPath(dirname(path), 'r');
}

export async function writeDurably(path, bytes) {
  const temporary = `${path}.tmp-${randomUUID()}`;
  const file = await open(temporary, 'wx', 0o644);
  try {
    try {
      await file.writeFile(bytes);
      await file.sync();
    } finally {
      await file.close();
    }
    await rename(temporary, path);
    await syncDirectory(path);
  } finally {
    try {
      await unlink(temporary);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
}

function decodeState(bytes, path, ledger) {
  const state = JSON.parse(bytes.toString('utf8'));
  if (state?.version !== 1 || typeof state.key !== 'string' || path !== statePath(ledger, state.key) ||
      (state.lastRecovery != null && typeof state.lastRecovery !== 'string') ||
      (state.lastOccurrenceId != null && !UUID.test(state.lastOccurrenceId)) ||
      typeof state.infoClosed !== 'boolean' || !Array.isArray(state.queue) ||
      state.queue.some((entry) => !entry?.row || !UUID.test(entry.row.id) || entry.row.dedupe_key !== state.key ||
        (entry.matchedId !== null && !UUID.test(entry.matchedId)) ||
        (entry.recovery !== null && typeof entry.recovery !== 'string'))) {
    throw new Error(`Invalid durable watchdog state: ${path}`);
  }
  return state;
}

async function readState(ledger, key) {
  const path = statePath(ledger, key);
  const bytes = await readOptional(path);
  return bytes ? decodeState(bytes, path, ledger) : { version: 1, key, infoClosed: false, queue: [] };
}

async function writeState(ledger, state) {
  await writeDurably(statePath(ledger, state.key), JSON.stringify(state));
}

export async function listPendingWatchdogKeys(ledger) {
  const prefix = statePrefix(ledger);
  const directory = dirname(prefix);
  const leaf = basename(prefix);
  const names = await readdir(directory);
  const keys = [];
  for (const name of names) {
    if (!name.startsWith(leaf) || !/^[\da-f]{64}\.json$/.test(name.slice(leaf.length))) continue;
    const path = join(directory, name);
    const bytes = await readOptional(path);
    if (!bytes) continue;
    const state = decodeState(bytes, path, ledger);
    if (state.queue.length > 0) keys.push(state.key);
  }
  return keys;
}

/**
 * Design B r2 §1 (the second fence): every alert id any watchdog state file names — each queued row's id, its
 * matchedId, and the key's lastOccurrenceId. Alert compaction never archives one of these, because the watchdog
 * follows them by id in the live file. A state file that does not decode throws: compaction then refuses rather than
 * archive an id it could not rule out.
 */
export async function listWatchdogPinnedIds(ledger) {
  const prefix = statePrefix(ledger);
  const directory = dirname(prefix);
  const leaf = basename(prefix);
  let names;
  try {
    names = await readdir(directory);
  } catch (error) {
    if (error.code === 'ENOENT') return new Set();
    throw error;
  }
  const ids = new Set();
  for (const name of names) {
    if (!name.startsWith(leaf) || !/^[\da-f]{64}\.json$/.test(name.slice(leaf.length))) continue;
    const path = join(directory, name);
    const bytes = await readOptional(path);
    if (!bytes) continue;
    const state = decodeState(bytes, path, ledger);
    if (state.lastOccurrenceId) ids.add(state.lastOccurrenceId);
    for (const entry of state.queue) {
      ids.add(entry.row.id);
      if (entry.matchedId) ids.add(entry.matchedId);
    }
  }
  return ids;
}

export async function readWatchdogHead(ledger, key) {
  return (await readState(ledger, key)).queue[0] ?? null;
}

export async function readWatchdogLastRecovery(ledger, key) {
  return (await readState(ledger, key)).lastRecovery ?? null;
}

export async function observeWatchdogOccurrence(ledger, key, existingRow) {
  const state = await readState(ledger, key);
  const latest = state.queue.at(-1);
  if (latest) return { id: latest.row.id };
  // A ledger-only observation must not outlive a tracked occurrence that
  // entered and left the queue during the probe.
  if (existingRow?.dedupe_key === key && existingRow.id !== state.lastOccurrenceId &&
      UUID.test(existingRow.id) && isWatchdogReceiptAlert(existingRow)) {
    return { id: existingRow.id, legacy: { row: existingRow, previousId: state.lastOccurrenceId ?? null } };
  }
  return null;
}

export async function enqueueWatchdogAlert(ledger, row) {
  const key = row.dedupe_key;
  return withAlertFileLock(statePath(ledger, key), async () => {
    const state = await readState(ledger, key);
    if (state.infoClosed) return;
    const latest = state.queue.at(-1);
    if (latest && latest.recovery === null) return;
    state.queue.push({ row, recovery: null, matchedId: null });
    state.lastOccurrenceId = row.id;
    await writeState(ledger, state);
  });
}

export async function recordWatchdogRecovery(ledger, key, evidence, observed) {
  if (!observed) return;
  return withAlertFileLock(statePath(ledger, key), async () => {
    const state = await readState(ledger, key);
    const latest = state.queue.at(-1);
    if (latest) {
      if (observed.id !== latest.row.id || latest.recovery !== null) return;
      latest.recovery = evidence;
    } else {
      if (!observed.legacy || observed.legacy.previousId !== (state.lastOccurrenceId ?? null)) return;
      // An open alert from before rollout can have its first recovery after
      // rollout. Pin the observed row, including if it is resolved meanwhile.
      const { row } = observed.legacy;
      state.queue.push({ row, recovery: evidence, matchedId: row.id });
      state.lastOccurrenceId = row.id;
    }
    // Keep this marker after delivery retires the entry. A restarted check
    // can have an older failure streak even when the queue is already empty.
    state.lastRecovery = evidence;
    await writeState(ledger, state);
  });
}

export function isWatchdogReceiptAlert(row) {
  return (row.severity === 'warning' || row.severity === 'critical') &&
    (row.metadata?.source === WATCHDOG_SOURCE || WATCHDOG_KEY.test(row.dedupe_key ?? ''));
}

export function hasWatchdogReceipt(row) {
  const first = row.metadata?.watchdog_first_receipt;
  return (first?.id === row.id && Number.isFinite(Date.parse(first.delivered_at))) ||
    (Number.isInteger(row.metadata?.resurface_count) && row.metadata.resurface_count > 0 &&
      Number.isFinite(Date.parse(row.metadata.last_resurfaced_at)));
}

async function readLedger(ledger) {
  const raw = (await readOptional(ledger)) ?? Buffer.alloc(0);
  const byId = new Map();
  let start = 0;
  while (start < raw.length) {
    const newline = raw.indexOf(10, start);
    const end = newline < 0 ? raw.length : newline;
    try {
      const row = JSON.parse(raw.toString('utf8', start, end));
      if (row?.id && row.state && row.triggers_at) byId.set(row.id, { row, start, end });
    } catch {
      // Existing malformed bytes survive an append or targeted update.
    }
    start = end + 1;
  }
  return { raw, byId };
}

/**
 * Design B r2 C1: the store's reader joins the shared two-file rule. A row absent from the live file is looked up in
 * the resolved-alert archive (indexed, O(1) on a current index). Every archived row is resolved and was never a
 * live span, so it is read-only here: nothing is written back to the archive, and `writeLedgerRow` keeps using live
 * spans only. It is consulted only where a live miss would otherwise decide something (a pinned match, an info key),
 * never for a new attempt's own id, so posting a new alert never depends on the archive.
 * `onUnreadable`: 'throw' where a wrong guess drops or mis-closes a queue head (the pinned match); 'pass' where the
 * cost of a guess is one duplicate info row, which is better than a refused alert. 'pass' logs and raises no page
 * from here, by choice, not by impossibility: the deferred page (noteArchiveUnreadable's setImmediate +
 * flushArchiveUnreadablePage) exists for a caller holding this lock, and commitWatchdogAttempt already takes an
 * injected callback. What carries the choice (Langston, Gate C call 1): (a) the cost is bounded at ONE duplicate info
 * row, because commitWatchdogAttempt latches state.infoClosed and enqueueWatchdogAlert returns early on it; (b) every realistic
 * unreadable reason is FILE state, not process state, so an app-side reader of the same archive raises the page
 * within one compaction cycle. If (b) stops holding, route this arm through the injected callback.
 */
function archivedRow(ledger, query, onUnreadable) {
  const found = lookupArchive(ledger, query);
  if (found.kind === 'indeterminate') {
    const what = `watchdog ${query.id ? `row ${query.id}` : `key ${query.key}`}: the resolved-alert archive is unreadable (${found.reason})`;
    if (onUnreadable === 'throw') throw new Error(`Could not determine ${what}`);
    console.warn(`[WATCHDOG_STORE][ARCHIVE_UNREADABLE] treating ${what} as absent`);
    return undefined;
  }
  return found.kind === 'found' ? found.row : undefined;
}

async function writeLedgerRow(ledger, raw, row, previous) {
  const bytes = Buffer.from(JSON.stringify(row));
  if (previous) {
    await writeDurably(ledger, Buffer.concat([raw.subarray(0, previous.start), bytes, raw.subarray(previous.end)]));
    return;
  }
  const separator = raw.length && raw.at(-1) !== 10 ? '\n' : '';
  await writeDurably(ledger, Buffer.concat([raw, Buffer.from(separator), bytes, Buffer.from('\n')]));
}

async function flushLedger(ledger) {
  await syncPath(ledger, 'r+');
  await syncDirectory(ledger);
}

function withLedgerAndState(ledger, key, update) {
  return withAlertFileLock(ledger, () => withAlertFileLock(statePath(ledger, key), update));
}

export function commitWatchdogAttempt(ledger, key, id, emitPath, validateCategory) {
  return withLedgerAndState(ledger, key, async () => {
    const state = await readState(ledger, key);
    const { raw, byId } = await readLedger(ledger);
    const exact = byId.get(id)?.row;
    const head = state.queue[0];
    if (head?.row.id !== id) return exact?.dedupe_key === key ? exact : null;

    const info = head.row.severity === 'info';
    // The matched row is pinned against compaction (listWatchdogPinnedIds); the archive read is the second fence.
    let row = head.matchedId ? byId.get(head.matchedId)?.row ?? archivedRow(ledger, { id: head.matchedId }, 'throw') : exact;
    if (head.matchedId && (!row || row.dedupe_key !== key)) {
      throw new Error(`Durable watchdog match is absent from the ledger and the archive: ${head.matchedId}`);
    }
    if (!row) {
      row = [...byId.values()].find(({ row }) => row.dedupe_key === key &&
        (info || (row.state !== 'resolved' && isWatchdogReceiptAlert(row))))?.row;
      // An info key is closed by ANY row with the key, so an archived one counts. A non-info key needs an unresolved
      // receipt row, and every archived row is resolved, so the archive cannot supply one and is not read.
      if (!row && info) row = archivedRow(ledger, { key }, 'pass');
    }
    if (row) {
      if (row.dedupe_key !== key) throw new Error(`Watchdog attempt ID belongs to another key: ${id}`);
      if (!info && row.state !== 'resolved' && !isWatchdogReceiptAlert(row)) {
        throw new Error(`Watchdog attempt matched an ineligible receipt row: ${row.id}`);
      }
      if (head.matchedId !== row.id || row.state === 'resolved') await flushLedger(ledger);
    } else {
      validateCategory?.(head.row.category);
      row = { ...head.row, metadata: { ...head.row.metadata, source: WATCHDOG_SOURCE, emit_path: emitPath } };
      await writeLedgerRow(ledger, raw, row);
    }

    if (row.state === 'resolved' || info) {
      state.queue.shift();
      state.infoClosed = info;
      await writeState(ledger, state);
    } else if (head.matchedId !== row.id) {
      head.matchedId = row.id;
      await writeState(ledger, state);
    }
    return row;
  });
}

export function recoverWatchdogAttempt(ledger, key, id, makeResolved) {
  return withLedgerAndState(ledger, key, async () => {
    const state = await readState(ledger, key);
    const head = state.queue[0];
    if (head?.row.id !== id || !head.recovery || !head.matchedId) return null;
    const { raw, byId } = await readLedger(ledger);
    const live = byId.get(head.matchedId);
    const matched = live ?? (() => { const row = archivedRow(ledger, { id: head.matchedId }, 'throw'); return row && { row }; })();
    if (!matched || matched.row.dedupe_key !== key) return null;
    // An archive row comes back as { row } with no start/end; writeLedgerRow would treat that as a whole-ledger span.
    // Every archived row is resolved (scanArchiveBytes, rowAt), so the write branch below cannot take it: say so here.
    if (!live && matched.row.state !== 'resolved') throw new Error(`watchdog row ${head.matchedId}: an archive row that is not resolved`);
    let row = matched.row;
    if (row.state === 'resolved') {
      await flushLedger(ledger);
    } else {
      if (!isWatchdogReceiptAlert(row) || !hasWatchdogReceipt(row)) return null;
      row = makeResolved(row, head.recovery);
      await writeLedgerRow(ledger, raw, row, matched);
    }
    state.queue.shift();
    await writeState(ledger, state);
    return row;
  });
}

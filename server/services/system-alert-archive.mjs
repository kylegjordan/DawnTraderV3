// B-XSTOCK-SCAN-STALLS design B r2 §2 (Langston ruling 1587067562129363050): the resolved-alert archive.
//
// The archive is the truth; the index only makes it fast.
//   archive  <alerts>.archive.jsonl      append-only, written only by compaction, every row resolved
//   index    <alerts>.archive-index.json rebuilt in full from the archive by every compaction, never appended to
//
// A lookup by dedupe key or by id has three cases, each a different code path:
//   1. index valid (the archive's {dev, ino, size, mtimeNs} equals the index's): answer from the index; a key absent
//      from a valid index is a MEASURED absence.
//   2. index stale: same dev+ino and the archive grew ⇒ scan only the bytes past the indexed size; any other mismatch
//      (smaller, other inode, index missing or unparsable) ⇒ scan the whole archive. Either way the answer is a
//      measurement, never an absence read off a stale index. Each case logs one counted [ALERT_ARCHIVE][INDEX_STALE].
//   3. archive unreadable (I/O error, a malformed or non-resolved complete line, or an index with no archive):
//      the answer is 'indeterminate' — the caller refuses; it never reads that as absent.
// No archive and no index is case 1 with an empty archive: nothing was ever archived.
//
// An unterminated final segment is an append in progress (compaction appends outside the store lock) or a torn
// append from a crashed compaction. Readers ignore it: compaction drops a row from the live file only after its
// archive line is complete and fsynced, so every row in such a segment is still in the live file. Compaction
// truncates a torn segment before it appends.
//
// Python readers follow the same two-file rule: read the archive, then the live file; the last row per id wins.
import fs from 'node:fs';

export const ARCHIVE_INDEX_VERSION = 1;

export function archivePathsFor(alertsFile) {
  const base = alertsFile.replace(/\.jsonl$/, '');
  return { archive: `${base}.archive.jsonl`, index: `${base}.archive-index.json` };
}

export class AlertArchiveUnreadable extends Error {
  constructor(reason, options) {
    super(`alert archive unreadable: ${reason}`, options);
    this.name = 'AlertArchiveUnreadable';
    this.reason = reason;
  }
}

/** Test hook: how each lookup was answered since the last reset. */
export const __archiveCounters__ = { indexHits: 0, tailScans: 0, fullScans: 0 };

function identityOf(st) {
  return { dev: String(st.dev), ino: String(st.ino), size: String(st.size), mtimeNs: String(st.mtimeNs) };
}

function sameIdentity(a, b) {
  return a.dev === b.dev && a.ino === b.ino && a.size === b.size && a.mtimeNs === b.mtimeNs;
}

function errorReason(err) {
  return err instanceof Error ? err.message : String(err);
}

/**
 * Parse every newline-terminated line of `buf`. Offsets are absolute (`base` + position in `buf`). The latest line per
 * dedupe key and per id wins. A complete line that does not parse, lacks id/state/triggers_at, or is not resolved
 * throws AlertArchiveUnreadable. Returns the maps and the absolute offset just past the last complete line.
 */
export function scanArchiveBytes(buf, base = 0) {
  const keys = new Map();
  const ids = new Map();
  let start = 0;
  for (;;) {
    const newline = buf.indexOf(10, start);
    if (newline < 0) break;
    if (newline > start) {
      const text = buf.toString('utf8', start, newline);
      let row;
      try {
        row = JSON.parse(text);
      } catch (err) {
        throw new AlertArchiveUnreadable(`malformed line at offset ${base + start}`, { cause: err });
      }
      if (!row || typeof row.id !== 'string' || !row.state || !row.triggers_at) {
        throw new AlertArchiveUnreadable(`line without id/state/triggers_at at offset ${base + start}`);
      }
      if (row.state !== 'resolved') {
        throw new AlertArchiveUnreadable(`non-resolved row ${row.id} at offset ${base + start}`);
      }
      const span = [base + start, newline - start];
      ids.set(row.id, span);
      if (typeof row.dedupe_key === 'string' && row.dedupe_key.length > 0) keys.set(row.dedupe_key, span);
    }
    start = newline + 1;
  }
  return { keys, ids, end: base + start };
}

function readIndex(indexPath) {
  let raw;
  try {
    raw = fs.readFileSync(indexPath, 'utf8');
  } catch (err) {
    if (err.code === 'ENOENT') return { state: 'missing' };
    throw err;
  }
  try {
    const idx = JSON.parse(raw);
    if (idx?.version === ARCHIVE_INDEX_VERSION && idx.archive && typeof idx.archive.size === 'string' &&
        typeof idx.end === 'string' && idx.keys && typeof idx.keys === 'object' && idx.ids && typeof idx.ids === 'object') {
      return { state: 'present', idx };
    }
  } catch {
    // fall through: an unparsable index is treated as missing, which forces a full scan of the archive
  }
  return { state: 'unparsable' };
}

function readSpan(fd, [offset, length]) {
  const buf = Buffer.alloc(length);
  let got = 0;
  while (got < length) {
    const n = fs.readSync(fd, buf, got, length - got, offset + got);
    if (n === 0) throw new AlertArchiveUnreadable(`short read at offset ${offset}`);
    got += n;
  }
  return buf;
}

function readFrom(fd, from, to) {
  return to > from ? readSpan(fd, [from, to - from]) : Buffer.alloc(0);
}

function rowAt(fd, span, field, value) {
  let row;
  try {
    row = JSON.parse(readSpan(fd, span).toString('utf8'));
  } catch (err) {
    if (err instanceof AlertArchiveUnreadable) throw err;
    throw new AlertArchiveUnreadable(`indexed line at offset ${span[0]} does not parse`, { cause: err });
  }
  if (row?.[field] !== value || row.state !== 'resolved') {
    throw new AlertArchiveUnreadable(`indexed line at offset ${span[0]} is not ${field}=${value}`);
  }
  return row;
}

/**
 * Look one row up in the archive by `{ key }` (dedupe_key) or `{ id }`.
 * Returns `{ kind: 'found', row }`, `{ kind: 'absent' }` or `{ kind: 'indeterminate', reason }`. Never throws.
 */
export function lookupArchive(alertsFile, query, log = console.warn) {
  const { archive, index } = archivePathsFor(alertsFile);
  const byKey = typeof query.key === 'string';
  const field = byKey ? 'dedupe_key' : 'id';
  const value = byKey ? query.key : query.id;
  const mapName = byKey ? 'keys' : 'ids';
  let fd;
  try {
    fd = fs.openSync(archive, 'r');
  } catch (err) {
    if (err.code !== 'ENOENT') return { kind: 'indeterminate', reason: `open archive: ${errorReason(err)}` };
    try {
      return fs.existsSync(index)
        ? { kind: 'indeterminate', reason: 'index exists but the archive does not' }
        : { kind: 'absent' };
    } catch (err2) {
      return { kind: 'indeterminate', reason: `stat index: ${errorReason(err2)}` };
    }
  }
  try {
    const identity = identityOf(fs.fstatSync(fd, { bigint: true }));
    const read = readIndex(index);
    if (read.state === 'present' && sameIdentity(read.idx.archive, identity)) {
      __archiveCounters__.indexHits++;
      const span = Object.hasOwn(read.idx[mapName], value) ? read.idx[mapName][value] : undefined;
      return span ? { kind: 'found', row: rowAt(fd, span, field, value) } : { kind: 'absent' };
    }
    let baseSpan;
    let from = 0;
    if (read.state === 'present' && read.idx.archive.dev === identity.dev && read.idx.archive.ino === identity.ino &&
        BigInt(read.idx.archive.size) < BigInt(identity.size)) {
      __archiveCounters__.tailScans++;
      log(`[ALERT_ARCHIVE][INDEX_STALE] case=tail indexed_end=${read.idx.end} archive_size=${identity.size}`);
      baseSpan = Object.hasOwn(read.idx[mapName], value) ? read.idx[mapName][value] : undefined;
      from = Number(read.idx.end);
    } else {
      __archiveCounters__.fullScans++;
      const why = read.state !== 'present' ? `index-${read.state}`
        : read.idx.archive.ino !== identity.ino || read.idx.archive.dev !== identity.dev ? 'archive-replaced'
        : BigInt(read.idx.archive.size) > BigInt(identity.size) ? 'archive-shrank' : 'archive-rewritten';
      log(`[ALERT_ARCHIVE][INDEX_STALE] case=full reason=${why} archive_size=${identity.size}`);
      // Langston Gate A C-2: same file, fewer bytes than the index recorded ⇒ the append-only archive provably lost
      // rows. A scan would answer 'absent' for a lost key and lift its one_shot suppression, so refuse instead. The
      // next compaction rebuilds the index from the archive as it stands, which clears this (one night, not forever).
      if (why === 'archive-shrank') {
        return { kind: 'indeterminate', reason: `archive shrank below its index (indexed ${read.idx.archive.size} B, now ${identity.size} B)` };
      }
    }
    const tail = scanArchiveBytes(readFrom(fd, from, Number(identity.size)), from);
    const span = tail[mapName].get(value) ?? baseSpan;
    return span ? { kind: 'found', row: rowAt(fd, span, field, value) } : { kind: 'absent' };
  } catch (err) {
    return { kind: 'indeterminate', reason: errorReason(err) };
  } finally {
    fs.closeSync(fd);
  }
}

/**
 * Every row in the archive, in file order (an id can repeat after a crashed compaction; the caller keeps the last per
 * id). No archive and no index ⇒ []. Throws AlertArchiveUnreadable when the archive cannot be read.
 */
export function readArchiveRows(alertsFile) {
  const { archive, index } = archivePathsFor(alertsFile);
  let fd;
  try {
    fd = fs.openSync(archive, 'r');
  } catch (err) {
    if (err.code !== 'ENOENT') throw new AlertArchiveUnreadable(`read archive: ${errorReason(err)}`, { cause: err });
    if (fs.existsSync(index)) throw new AlertArchiveUnreadable('index exists but the archive does not');
    return [];
  }
  try {
    const identity = identityOf(fs.fstatSync(fd, { bigint: true }));
    // Langston Gate A fold review (observation): the whole-history reader applies the lookup's C-2 rule too. Same
    // file, fewer bytes than the index recorded ⇒ rows were lost, and returning the survivors would read as the
    // complete history. Identity and bytes come from one descriptor, as in lookupArchive.
    let read;
    try {
      read = readIndex(index);
    } catch (err) {
      throw new AlertArchiveUnreadable(`read index: ${errorReason(err)}`, { cause: err });
    }
    if (read.state === 'present' && read.idx.archive.dev === identity.dev && read.idx.archive.ino === identity.ino &&
        BigInt(read.idx.archive.size) > BigInt(identity.size)) {
      throw new AlertArchiveUnreadable(
        `archive shrank below its index (indexed ${read.idx.archive.size} B, now ${identity.size} B)`);
    }
    const buf = readFrom(fd, 0, Number(identity.size));
    const { end } = scanArchiveBytes(buf, 0); // validates every complete line
    const rows = [];
    for (const line of buf.toString('utf8', 0, end).split('\n')) if (line.length > 0) rows.push(JSON.parse(line));
    return rows;
  } catch (err) {
    if (err instanceof AlertArchiveUnreadable) throw err;
    throw new AlertArchiveUnreadable(`read archive: ${errorReason(err)}`, { cause: err });
  } finally {
    fs.closeSync(fd);
  }
}

/**
 * Build the full index from the archive as it stands (compaction calls this OUTSIDE the store lock, after its append
 * is fsynced). The identity is read from the same descriptor the bytes come from. A torn final segment is excluded
 * from `end`; compaction has already truncated one before its own append.
 */
export function buildArchiveIndex(alertsFile) {
  const { archive } = archivePathsFor(alertsFile);
  const fd = fs.openSync(archive, 'r');
  try {
    const identity = identityOf(fs.fstatSync(fd, { bigint: true }));
    const scan = scanArchiveBytes(readFrom(fd, 0, Number(identity.size)), 0);
    return {
      version: ARCHIVE_INDEX_VERSION,
      archive: identity,
      end: String(scan.end),
      keys: Object.fromEntries(scan.keys),
      ids: Object.fromEntries(scan.ids),
    };
  } finally {
    fs.closeSync(fd);
  }
}

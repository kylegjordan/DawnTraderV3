/**
 * B-XSTOCK-SCAN-STALLS design B r2 §2 — the resolved-alert archive reader.
 * Each of the three lookup cases is a different code path; each gets its own arm, and both arms (found / absent)
 * where an arm can come out either way.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import * as fs from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import {
  archivePathsFor,
  buildArchiveIndex,
  lookupArchive,
  readArchiveRows,
  __archiveCounters__,
} from '../../services/system-alert-archive.mjs';

let dir: string;
let alerts: string;
let archive: string;
let index: string;
const logs: string[] = [];
const log = (l: string) => { logs.push(l); };

function row(id: string, key: string | null, extra: Record<string, unknown> = {}) {
  return { id, dedupe_key: key, state: 'resolved', triggers_at: '2026-12-01T00:00:00.000Z', title: id, ...extra };
}
function lines(...rows: object[]) {
  return rows.map((r) => JSON.stringify(r)).join('\n') + '\n';
}
function writeIndex() {
  fs.writeFileSync(index, JSON.stringify(buildArchiveIndex(alerts)));
}
function resetCounters() {
  __archiveCounters__.indexHits = 0;
  __archiveCounters__.tailScans = 0;
  __archiveCounters__.fullScans = 0;
  logs.length = 0;
}

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), 'alert-archive-'));
  alerts = path.join(dir, 'system-alerts.jsonl');
  ({ archive, index } = archivePathsFor(alerts));
  resetCounters();
});
afterEach(() => {
  fs.rmSync(dir, { recursive: true, force: true });
});

describe('archive paths', () => {
  it('sit beside the live file', () => {
    expect(archive).toBe(path.join(dir, 'system-alerts.archive.jsonl'));
    expect(index).toBe(path.join(dir, 'system-alerts.archive-index.json'));
  });
});

describe('no archive', () => {
  it('no archive and no index is an empty archive: absent', () => {
    expect(lookupArchive(alerts, { key: 'k' }, log)).toEqual({ kind: 'absent' });
    expect(readArchiveRows(alerts)).toEqual([]);
  });
  it('an index with no archive is indeterminate, never absent', () => {
    fs.writeFileSync(index, '{}');
    const got = lookupArchive(alerts, { key: 'k' }, log);
    expect(got.kind).toBe('indeterminate');
    expect(() => readArchiveRows(alerts)).toThrow(/index exists but the archive does not/);
  });
});

describe('case 1 — valid index', () => {
  it('answers from the index: found by key and by id, and a missing key is a measured absence', () => {
    fs.writeFileSync(archive, lines(row('a1', 'k1'), row('a2', 'k2')));
    writeIndex();
    resetCounters();
    const byKey = lookupArchive(alerts, { key: 'k2' }, log);
    expect(byKey).toMatchObject({ kind: 'found', row: { id: 'a2' } });
    expect(lookupArchive(alerts, { id: 'a1' }, log)).toMatchObject({ kind: 'found', row: { dedupe_key: 'k1' } });
    expect(lookupArchive(alerts, { key: 'nope' }, log)).toEqual({ kind: 'absent' });
    expect(__archiveCounters__).toEqual({ indexHits: 3, tailScans: 0, fullScans: 0 });
    expect(logs).toEqual([]);
  });
  it('the latest line per key wins', () => {
    fs.writeFileSync(archive, lines(row('old', 'k'), row('new', 'k')));
    writeIndex();
    expect(lookupArchive(alerts, { key: 'k' }, log)).toMatchObject({ kind: 'found', row: { id: 'new' } });
  });
  it('an index entry that points at the wrong line is indeterminate', () => {
    fs.writeFileSync(archive, lines(row('a1', 'k1'), row('a2', 'k2')));
    const idx = buildArchiveIndex(alerts);
    idx.keys.k1 = idx.keys.k2; // corrupt: identity still valid
    fs.writeFileSync(index, JSON.stringify(idx));
    expect(lookupArchive(alerts, { key: 'k1' }, log).kind).toBe('indeterminate');
  });
});

describe('case 2 — stale index', () => {
  it('archive grew on the same inode: scans only the tail, finds old and new keys, logs the case', () => {
    fs.writeFileSync(archive, lines(row('a1', 'k1')));
    writeIndex();
    fs.appendFileSync(archive, lines(row('a2', 'k2')));
    resetCounters();
    expect(lookupArchive(alerts, { key: 'k2' }, log)).toMatchObject({ kind: 'found', row: { id: 'a2' } });
    expect(lookupArchive(alerts, { key: 'k1' }, log)).toMatchObject({ kind: 'found', row: { id: 'a1' } });
    expect(lookupArchive(alerts, { key: 'k3' }, log)).toEqual({ kind: 'absent' });
    expect(__archiveCounters__.tailScans).toBe(3);
    expect(__archiveCounters__.indexHits).toBe(0);
    expect(logs.every((l) => l.startsWith('[ALERT_ARCHIVE][INDEX_STALE] case=tail'))).toBe(true);
  });
  it('a key re-archived in the tail answers with the tail row', () => {
    fs.writeFileSync(archive, lines(row('first', 'k')));
    writeIndex();
    fs.appendFileSync(archive, lines(row('second', 'k')));
    expect(lookupArchive(alerts, { key: 'k' }, log)).toMatchObject({ kind: 'found', row: { id: 'second' } });
  });
  it('archive replaced by a new inode: full scan', () => {
    fs.writeFileSync(archive, lines(row('a1', 'k1')));
    writeIndex();
    const tmp = `${archive}.tmp`;
    fs.writeFileSync(tmp, lines(row('b1', 'kb')));
    fs.renameSync(tmp, archive);
    resetCounters();
    expect(lookupArchive(alerts, { key: 'kb' }, log)).toMatchObject({ kind: 'found', row: { id: 'b1' } });
    expect(lookupArchive(alerts, { key: 'k1' }, log)).toEqual({ kind: 'absent' });
    expect(__archiveCounters__.fullScans).toBe(2);
  });
  it('archive shrank on the same inode: indeterminate for every key (Langston Gate A C-2), never a measured absence', () => {
    fs.writeFileSync(archive, lines(row('a1', 'k1'), row('a2', 'k2')));
    writeIndex();
    fs.truncateSync(archive, Buffer.byteLength(lines(row('a1', 'k1'))));
    resetCounters();
    // k2's row is gone from the bytes; a scan would say 'absent' and lift its one_shot suppression.
    expect(lookupArchive(alerts, { key: 'k2' }, log)).toMatchObject({ kind: 'indeterminate', reason: expect.stringMatching(/shrank below its index/) });
    // k1 is still in the bytes, but the archive has provably lost rows, so no answer from it is trusted.
    expect(lookupArchive(alerts, { key: 'k1' }, log)).toMatchObject({ kind: 'indeterminate' });
    expect(logs[0]).toMatch(/case=full reason=archive-shrank/);
  });
  it('readArchiveRows refuses a shrunk archive too, and still reads a grown one whole (Langston fold observation)', () => {
    fs.writeFileSync(archive, lines(row('a1', 'k1'), row('a2', 'k2')));
    writeIndex();
    fs.appendFileSync(archive, lines(row('a3', 'k3')));
    expect(readArchiveRows(alerts).map((r) => (r as { id: string }).id)).toEqual(['a1', 'a2', 'a3']);
    fs.truncateSync(archive, Buffer.byteLength(lines(row('a1', 'k1'))));
    // The survivors would read as the complete history; the reader refuses instead.
    expect(() => readArchiveRows(alerts)).toThrow(/shrank below its index/);
  });
  it('archive grown on the same inode stays a tail scan (the shrink refusal does not catch growth)', () => {
    fs.writeFileSync(archive, lines(row('a1', 'k1')));
    writeIndex();
    fs.appendFileSync(archive, lines(row('a2', 'k2')));
    resetCounters();
    expect(lookupArchive(alerts, { key: 'k2' }, log)).toMatchObject({ kind: 'found', row: { id: 'a2' } });
    expect(__archiveCounters__.tailScans).toBe(1);
  });
  it('a key named like an Object.prototype member is a measured absence, not a prototype read', () => {
    fs.writeFileSync(archive, lines(row('a1', 'k1')));
    writeIndex();
    for (const key of ['__proto__', 'constructor', 'toString']) {
      expect(lookupArchive(alerts, { key }, log)).toEqual({ kind: 'absent' });
      expect(lookupArchive(alerts, { id: key }, log)).toEqual({ kind: 'absent' });
    }
  });
  it('archive present, index missing or unparsable: full scan', () => {
    fs.writeFileSync(archive, lines(row('a1', 'k1')));
    expect(lookupArchive(alerts, { key: 'k1' }, log)).toMatchObject({ kind: 'found' });
    fs.writeFileSync(index, 'not json');
    expect(lookupArchive(alerts, { key: 'k1' }, log)).toMatchObject({ kind: 'found' });
    expect(__archiveCounters__.fullScans).toBe(2);
    expect(logs[0]).toMatch(/reason=index-missing/);
    expect(logs[1]).toMatch(/reason=index-unparsable/);
  });
});

describe('case 3 — unreadable archive', () => {
  it('a malformed complete line is indeterminate', () => {
    fs.writeFileSync(archive, lines(row('a1', 'k1')) + '{oops\n');
    expect(lookupArchive(alerts, { key: 'k1' }, log).kind).toBe('indeterminate');
    expect(() => readArchiveRows(alerts)).toThrow(/malformed line/);
  });
  it('a non-resolved row in the archive is indeterminate', () => {
    fs.writeFileSync(archive, lines(row('a1', 'k1', { state: 'active' })));
    expect(lookupArchive(alerts, { key: 'k1' }, log).kind).toBe('indeterminate');
  });
});

describe('unterminated final segment', () => {
  it('is ignored by lookups and by readArchiveRows (its rows are still live)', () => {
    fs.writeFileSync(archive, lines(row('a1', 'k1')) + JSON.stringify(row('a2', 'k2')));
    expect(lookupArchive(alerts, { key: 'k2' }, log)).toEqual({ kind: 'absent' });
    expect(lookupArchive(alerts, { key: 'k1' }, log)).toMatchObject({ kind: 'found' });
    expect(readArchiveRows(alerts).map((r) => (r as { id: string }).id)).toEqual(['a1']);
    expect(buildArchiveIndex(alerts).end).toBe(String(Buffer.byteLength(lines(row('a1', 'k1')))));
  });
});

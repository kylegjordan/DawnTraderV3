import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  DAY_MS, DISK_FILE_SPECS, boundsFromName, isSelectable, planSpecWindows, specHotDays,
} from '../../services/data-archive/disk-file-tiering.js';
import {
  VTS_REPLAY_FLOOR_SQL, VTS_RESCORE_OLD_LABEL_PREDICATE, replayFloorDayMs, timestampMs,
} from '../../services/data-archive/vts-replay-floor.js';

// B-OUTCOME-CORPUS-CAPTURE P2 (pre-audit §6, Langston Step-2 clearance 1581800074902507661): the VTS trade-log
// folder joins the nightly disk-file move with its own 92-day window (P2b), never today's file (P2c), and a floor
// that keeps every day the factor replay or the re-score could still read (P2e).

const VT = DISK_FILE_SPECS.find((s) => s.folder === 'logs/virtual_trades')!;
const NOW = Date.parse('2026-12-13T23:00:00Z');
const day = (d: string) => boundsFromName(VT, `${d}.json`)!;
const KEY = 'disk_file_hot_days_virtual_trades';
const withKey = new Map<string, unknown>([[KEY, 92]]);

describe('P2a — the virtual_trades spec and its name shape', () => {
  it('is registered once, with its own key and the replay floor', () => {
    expect(DISK_FILE_SPECS.filter((s) => s.folder === 'logs/virtual_trades')).toHaveLength(1);
    expect(VT.sourceTable).toBe('disk_file.virtual_trades');
    expect(VT.hotDaysKey).toBe(KEY);
    expect(VT.replayFloorGuard).toBe(true);
  });
  it('the other five folders are unchanged: no own key, no floor', () => {
    const others = DISK_FILE_SPECS.filter((s) => s !== VT);
    expect(others).toHaveLength(5);
    for (const s of others) { expect(s.hotDaysKey).toBeUndefined(); expect(s.replayFloorGuard).toBeUndefined(); }
  });
  it('accepts a day file and refuses .jsonl, the .bak copy on staging, a temp, and an impossible date', () => {
    expect(boundsFromName(VT, '2026-12-12.json')?.start.toISOString()).toBe('2026-12-12T00:00:00.000Z');
    expect(boundsFromName(VT, '2026-12-12.jsonl')).toBeNull();
    expect(boundsFromName(VT, '2026-05-13.json.bak.2026-05-13-bnew27')).toBeNull();
    expect(boundsFromName(VT, '2026-12-12.json.tiering.gz')).toBeNull();
    expect(boundsFromName(VT, '2026-02-30.json')).toBeNull();
  });
});

describe('P2b — the folder\'s own window; a missing key skips only this folder', () => {
  it('reads its own key, and the other folders keep the global window', () => {
    expect(specHotDays(VT, 35, withKey)).toBe(92);
    for (const s of DISK_FILE_SPECS.filter((x) => x !== VT)) expect(specHotDays(s, 35, withKey)).toBe(35);
  });
  it('missing, zero, negative, non-numeric or non-finite is missing_key — never the global 35', () => {
    for (const v of [undefined, 0, -1, '92', Number.NaN, Number.POSITIVE_INFINITY, null]) {
      const m = new Map<string, unknown>(v === undefined ? [] : [[KEY, v]]);
      expect(specHotDays(VT, 35, m)).toBe('missing_key');
    }
  });
  it('with the key absent the plan skips virtual_trades, names it, and keeps the other five', async () => {
    let reads = 0;
    const plan = await planSpecWindows(DISK_FILE_SPECS, 35, new Map(), async () => { reads++; return null; });
    expect(plan.windows.map((w) => w.spec.folder)).not.toContain('logs/virtual_trades');
    expect(plan.windows).toHaveLength(5);
    expect(plan.skipped).toEqual(['virtual_trades:missing_key']);
    expect(plan.warnings).toHaveLength(1);
    expect(reads).toBe(0); // the floor is not read for a folder already skipped
  });
});

describe('P2c — today\'s file is never selected, whatever the window', () => {
  it('today stays even with a window of a fraction of a day; yesterday can move', () => {
    expect(isSelectable(day('2026-12-13'), NOW, 0.0001, null)).toBe(false);
    expect(isSelectable(day('2026-12-12'), NOW, 0.0001, null)).toBe(true);
  });
  it('a file dated after today stays', () => {
    expect(isSelectable(day('2026-12-14'), NOW, 0.0001, null)).toBe(false);
  });
  it('the 92-day boundary on 2026-12-13: 09-11 moves, 09-12 stays', () => {
    expect(isSelectable(day('2026-09-11'), NOW, 92, null)).toBe(true);
    expect(isSelectable(day('2026-09-12'), NOW, 92, null)).toBe(false);
  });
});

describe('P2e — the replay floor', () => {
  const ms = (iso: string) => Date.parse(iso);
  it('a pending row dated D keeps every file from D-1 on', () => {
    const floor = replayFloorDayMs(ms('2026-08-20T14:30:00Z'), null)!;
    expect(new Date(floor).toISOString()).toBe('2026-08-19T00:00:00.000Z');
    expect(isSelectable(day('2026-08-18'), NOW, 92, floor)).toBe(true);
    expect(isSelectable(day('2026-08-19'), NOW, 92, floor)).toBe(false);
    expect(isSelectable(day('2026-08-20'), NOW, 92, floor)).toBe(false);
  });
  it('an old-label completed row dated D does the same', () => {
    const floor = replayFloorDayMs(null, ms('2026-07-01T00:00:00Z'))!;
    expect(new Date(floor).toISOString()).toBe('2026-06-30T00:00:00.000Z');
    expect(isSelectable(day('2026-06-29'), NOW, 92, floor)).toBe(true);
    expect(isSelectable(day('2026-06-30'), NOW, 92, floor)).toBe(false);
  });
  it('with both populations present the earlier one decides', () => {
    expect(replayFloorDayMs(ms('2026-08-20T00:00:00Z'), ms('2026-07-01T23:59:59Z'))).toBe(ms('2026-06-30T00:00:00Z'));
    expect(replayFloorDayMs(ms('2026-06-02T00:00:01Z'), ms('2026-07-01T00:00:00Z'))).toBe(ms('2026-06-01T00:00:00Z'));
  });
  it('both NULL: no floor, the 92-day window alone decides', async () => {
    expect(replayFloorDayMs(null, null)).toBeNull();
    const plan = await planSpecWindows(DISK_FILE_SPECS, 35, withKey, async () => replayFloorDayMs(null, null));
    const w = plan.windows.find((x) => x.spec === VT)!;
    expect([w.hotDays, w.floorDayMs]).toEqual([92, null]);
    expect(plan.floors).toEqual(['virtual_trades:none']);
  });
  it('the plan names the floor day it used', async () => {
    const plan = await planSpecWindows(DISK_FILE_SPECS, 35, withKey, async () => replayFloorDayMs(ms('2026-08-20T14:30:00Z'), null));
    expect(plan.floors).toEqual(['virtual_trades:2026-08-19']);
    expect(plan.skipped).toEqual([]);
  });
  it('a throwing read skips virtual_trades only, names it, and the other five still run', async () => {
    const plan = await planSpecWindows(DISK_FILE_SPECS, 35, withKey, async () => { throw new Error('connection reset'); });
    expect(plan.windows.map((w) => w.spec.folder)).not.toContain('logs/virtual_trades');
    expect(plan.windows).toHaveLength(5);
    expect(plan.skipped).toEqual(['virtual_trades:floor_read_failed']);
    expect(plan.warnings[0]).toContain('connection reset');
    expect(plan.floors).toEqual([]);
  });
  it('a value that is not a timestamp throws (skips the folder) — it never reads as "no constraint"', async () => {
    expect(timestampMs(null)).toBeNull();
    expect(timestampMs(new Date('2026-08-20T00:00:00Z'))).toBe(ms('2026-08-20T00:00:00Z'));
    expect(timestampMs('2026-08-20 00:00:00+00')).toBe(ms('2026-08-20T00:00:00Z'));
    expect(() => timestampMs('not a time')).toThrow();
    expect(() => timestampMs(1797119986529)).toThrow();
    const plan = await planSpecWindows(DISK_FILE_SPECS, 35, withKey, async () => replayFloorDayMs(timestampMs('garbage'), null));
    expect(plan.skipped).toEqual(['virtual_trades:floor_read_failed']);
  });
  it('a non-finite floor from the reader also skips the folder', async () => {
    const plan = await planSpecWindows(DISK_FILE_SPECS, 35, withKey, async () => Number.NaN);
    expect(plan.skipped).toEqual(['virtual_trades:floor_read_failed']);
  });
});

describe('P2e — the floor query reads the two populations the re-score protects', () => {
  it('the re-score\'s own filter is built from the same predicate text', () => {
    const src = fs.readFileSync(path.join(__dirname, '../../scripts/replay-rescore.ts'), 'utf8');
    expect(src).toContain('const OLD_LABEL_FILTER: SQL = sql.raw(VTS_RESCORE_OLD_LABEL_PREDICATE);');
    expect(src).not.toMatch(/replay_outcome->>'source' = 'db'/);
  });
  it('the query is the pending population union the old-label completed population, VTS rows only', () => {
    expect(VTS_REPLAY_FLOOR_SQL).toContain(`WHERE source_type = 'vts_trade' AND replay_completed_at IS NULL`);
    expect(VTS_REPLAY_FLOOR_SQL).toContain(`WHERE source_type = 'vts_trade' AND replay_completed_at IS NOT NULL AND ${VTS_RESCORE_OLD_LABEL_PREDICATE}`);
    expect(VTS_RESCORE_OLD_LABEL_PREDICATE).toContain(`replay_outcome->>'outcome' = 'admitted_breakeven' AND replay_outcome->>'source' = 'db'`);
    expect(VTS_RESCORE_OLD_LABEL_PREDICATE).toContain(`replay_outcome->>'outcome' = 'unreplayable_real_rejected'`);
  });
});

describe('the DONE line still pages through archival-health', () => {
  it('the health check\'s pattern reads failed= from the extended line', () => {
    const line = '[disk-tiering] 2026-12-14T02:46:00.000Z DONE moved=3 failed=1 freed_bytes=10 free_after=20 stopped_by=none hot_days=35 skipped_specs=virtual_trades:missing_key replay_floor=none';
    expect(/DONE moved=\d+ failed=(\d+)/.exec(line)?.[1]).toBe('1');
    const health = fs.readFileSync(path.join(__dirname, '../../scripts/b-storage-archival-health.ts'), 'utf8');
    expect(health).toContain('donePattern: /DONE moved=\\d+ failed=(\\d+)/');
  });
  it('one day is DAY_MS', () => { expect(DAY_MS).toBe(86_400_000); });
});

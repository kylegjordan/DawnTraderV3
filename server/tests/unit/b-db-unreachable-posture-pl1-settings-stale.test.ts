/**
 * B-DB-UNREACHABLE-POSTURE PL-1 (#1260, objective 1) — no new position on settings older than the ceiling.
 *
 * Behaviour lives in `settings-staleness-gate.ts` (pure helper + one reader) and `getOldestSettingsAgeMs`; both are
 * exercised here against the real module-constants cache, seeded with real refresh times. The three engine call sites
 * are proven by source fences (this suite's convention for the active execution engine, which cannot be booted here).
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  settingsStaleRefusal, readSettingsStaleRefusal, SETTINGS_MAX_AGE_MODULE, SETTINGS_MAX_AGE_CONSTANT,
} from '../../services/settings-staleness-gate';
import {
  _seedModuleCacheForTests, clearModuleConstantsCache, getOldestSettingsAgeMs,
} from '../../services/module-constants-service';
import { OPEN_FAIL_STAGES } from '../../services/rtb-metrics-service';
import { STAGE_VERDICT } from '../../services/promotion-outcome-class';

const ROOT = join(__dirname, '..', '..', '..');
const read = (p: string) => readFileSync(join(ROOT, p), 'utf8');
const stripComments = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');

const ceilingRow = (value: unknown) => ({
  moduleName: SETTINGS_MAX_AGE_MODULE, exchange: '*', assetClass: '*', strategy: '*', regime: '*',
  constantName: SETTINGS_MAX_AGE_CONSTANT, value,
}) as any;

const NOW = 1_800_000_000_000;

describe('settingsStaleRefusal (pure)', () => {
  it('fresh settings: no refusal, including exactly at the ceiling', () => {
    expect(settingsStaleRefusal(0, 360_000)).toBeNull();
    expect(settingsStaleRefusal(359_999, 360_000)).toBeNull();
    expect(settingsStaleRefusal(360_000, 360_000)).toBeNull();
  });

  it('older than the ceiling: refuses and says how old, in seconds', () => {
    const r = settingsStaleRefusal(360_001, 360_000);
    expect(r).toMatch(/^no new position opened: settings older than the ceiling/);
    expect(r).toContain('360 s ago, ceiling 360 s');
    expect(settingsStaleRefusal(3_600_000, 360_000)).toContain('3600 s ago');
  });

  it('nothing cached yet: refuses (age unknown)', () => {
    expect(settingsStaleRefusal(null, 360_000)).toBe('no new position opened: no settings are cached yet, so their age is unknown');
  });

  it('no usable ceiling refuses — no code default (rule 15)', () => {
    for (const bad of [null, 0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      const r = settingsStaleRefusal(0, bad as number | null);
      expect(r, String(bad)).toMatch(/settings-age ceiling active_execution\.settings_max_age_ms could not be read/);
    }
    expect(settingsStaleRefusal(0, null, 'row missing')).toContain('(row missing)');
    expect(settingsStaleRefusal(0, -5)).toContain('(value -5 is not a positive number)');
  });

  it('C3: no refusal text claims the database is down', () => {
    const texts = [
      settingsStaleRefusal(999_999, 360_000), settingsStaleRefusal(null, 360_000),
      settingsStaleRefusal(0, null, 'x'), settingsStaleRefusal(0, -1),
    ];
    for (const t of texts) {
      expect(t).not.toBeNull();
      expect(t!).not.toMatch(/database|db\b|outage|unreachable/i);
    }
  });
});

describe('getOldestSettingsAgeMs', () => {
  beforeEach(() => clearModuleConstantsCache());
  afterEach(() => clearModuleConstantsCache());

  it('empty cache ⇒ null', () => {
    expect(getOldestSettingsAgeMs(NOW)).toBeNull();
  });

  it('takes the OLDEST module, not the newest', () => {
    _seedModuleCacheForTests('a', [], { lastRefreshedAt: NOW - 10_000 });
    _seedModuleCacheForTests('b', [], { lastRefreshedAt: NOW - 500_000 });
    _seedModuleCacheForTests('c', [], { lastRefreshedAt: NOW - 1_000 });
    expect(getOldestSettingsAgeMs(NOW)).toBe(500_000);
  });

  it('a default seed (no refresh time given) reads as age 0, never negative', () => {
    _seedModuleCacheForTests('a', []);
    expect(getOldestSettingsAgeMs(NOW)).toBe(0);
  });
});

describe('readSettingsStaleRefusal (real cache)', () => {
  beforeEach(() => clearModuleConstantsCache());
  afterEach(() => clearModuleConstantsCache());

  it('fresh cache with the ceiling row ⇒ open proceeds', () => {
    _seedModuleCacheForTests(SETTINGS_MAX_AGE_MODULE, [ceilingRow(360_000)], { lastRefreshedAt: NOW - 60_000 });
    _seedModuleCacheForTests('trade_exit_config', [], { lastRefreshedAt: NOW - 120_000 });
    expect(readSettingsStaleRefusal(NOW)).toBeNull();
  });

  it('one module older than the ceiling ⇒ refused, even though the ceiling module itself is fresh', () => {
    _seedModuleCacheForTests(SETTINGS_MAX_AGE_MODULE, [ceilingRow(360_000)], { lastRefreshedAt: NOW - 30_000 });
    _seedModuleCacheForTests('trade_exit_config', [], { lastRefreshedAt: NOW - 400_000 });
    expect(readSettingsStaleRefusal(NOW)).toContain('400 s ago, ceiling 360 s');
  });

  it('ceiling row missing ⇒ refused, citing why', () => {
    _seedModuleCacheForTests(SETTINGS_MAX_AGE_MODULE, [], { lastRefreshedAt: NOW });
    expect(readSettingsStaleRefusal(NOW)).toMatch(/could not be read \(/);
  });

  it('ceiling module not warm ⇒ refused', () => {
    _seedModuleCacheForTests('trade_exit_config', [], { lastRefreshedAt: NOW });
    expect(readSettingsStaleRefusal(NOW)).toMatch(/could not be read \(.*not warm/);
  });

  it('non-numeric ceiling ⇒ refused', () => {
    _seedModuleCacheForTests(SETTINGS_MAX_AGE_MODULE, [ceilingRow('360000')], { lastRefreshedAt: NOW });
    expect(readSettingsStaleRefusal(NOW)).toMatch(/could not be read/);
  });
});

describe('verdict tables', () => {
  it('SETTINGS_STALE is an open-fail stage and is engine-wide (signal handed back, not charged)', () => {
    expect(OPEN_FAIL_STAGES).toContain('SETTINGS_STALE');
    expect(STAGE_VERDICT.SETTINGS_STALE).toBe('RESTORE_GLOBAL');
  });
});

describe('engine call sites (source fences)', () => {
  const aee = stripComments(read('server/services/active-execution-engine.ts'));

  it('imports the gate', () => {
    expect(aee).toMatch(/import \{[^}]*\breadSettingsStaleRefusal\b[^}]*\} from '\.\/settings-staleness-gate\.js'/);
  });

  it('promotion loop: checks before its first database read and returns while stale', () => {
    const start = aee.indexOf('private startContinuousPromotionLoop(): void {');
    expect(start).toBeGreaterThan(0);
    const body = aee.slice(start, start + 4000);
    const gate = body.indexOf('readSettingsStaleRefusal()');
    const firstRead = body.indexOf('storage.getActiveOpenPositions(this.mode)');
    expect(gate).toBeGreaterThan(0);
    expect(firstRead).toBeGreaterThan(gate);
    expect(body.slice(gate, firstRead)).toMatch(/if \(settingsStale !== null\) \{[\s\S]*?return;\s*\}/);
  });

  it('open path: refuses after the guardrail and before the class stamp, recording the open failure', () => {
    const start = aee.indexOf('private async executeSimulatedTrade(');
    expect(start).toBeGreaterThan(0);
    const body = aee.slice(start);
    const guard = body.indexOf("stage: 'GUARDRAIL_BLOCK'");
    const gate = body.indexOf('readSettingsStaleRefusal()');
    const stamp = body.indexOf("stage: 'STAMP_MISSING'");
    expect(guard).toBeGreaterThan(0);
    expect(gate).toBeGreaterThan(guard);
    expect(stamp).toBeGreaterThan(gate);
    const seg = body.slice(gate, stamp);
    expect(seg).toContain("rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'SETTINGS_STALE', _settingsStale)");
    expect(seg).toContain("return { opened: false, stage: 'SETTINGS_STALE', reason: _settingsStale }");
  });

  it('promotion pass: an engine-wide pre-claim cause, below the kill switch', () => {
    const start = aee.indexOf('private async checkRtbPromotion(): Promise<void> {');
    expect(start).toBeGreaterThan(0);
    const body = aee.slice(start);
    const kill = body.indexOf("globalCause = 'kill_switch'");
    const gate = body.indexOf('readSettingsStaleRefusal()');
    expect(kill).toBeGreaterThan(0);
    expect(gate).toBeGreaterThan(kill);
    expect(body.slice(gate, gate + 300)).toMatch(/if \(globalCause === null && settingsStale !== null\) \{\s*globalCause = 'settings_stale';\s*globalDetail = settingsStale;/);
  });
});

describe('migration', () => {
  const FWD = '2026-12-05-b-db-unreachable-posture-settings-max-age.sql';
  const RB = '2026-12-05-b-db-unreachable-posture-settings-max-age-rollback.sql';

  it('seeds the global 360000 ms row and checks it', () => {
    const sql = read(`drizzle/migrations/${FWD}`);
    expect(sql).toContain("('active_execution', '*', '*', '*', '*', 'settings_max_age_ms', '360000'::jsonb, 'b-db-unreachable-posture')");
    expect(sql).toMatch(/ON CONFLICT \(module_name, exchange, asset_class, strategy, regime, constant_name\) DO NOTHING/);
    expect(sql).toMatch(/RAISE EXCEPTION 'B-DB-UNREACHABLE-POSTURE check/);
  });

  it('MANIFEST lists the forward file only', () => {
    const lines = read('drizzle/migrations/MANIFEST.txt').split(/\r?\n/).map((l) => l.trim());
    expect(lines).toContain(FWD);
    expect(lines).not.toContain(RB);
  });

  it('rollback removes the row and its _migrations record', () => {
    const sql = read(`drizzle/migrations/${RB}`);
    expect(sql).toMatch(/DELETE FROM module_constants[\s\S]*settings_max_age_ms/);
    expect(sql).toContain(`DELETE FROM _migrations WHERE name = '${FWD}'`);
  });
});

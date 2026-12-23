/**
 * B-WS-RECONNECT-BACKOFF-RESET (#1209, SPRINT_TO_LIVE_PLAN row 3a2) — plan item 3, the governed reconnect pair, EXECUTED.
 *
 * The Feed Integrity Monitor's reconnect cutoffs moved from two environment variables to two `module_constants` rows,
 * `feed_health` / `warning_reconnects` = 3 and `critical_reconnects` = 5 at (exchange '*', crypto_spot, strategy '*',
 * regime '*'). These tests run against the REAL module-constants cache (seeded through its test seam, not a mock), so the
 * class filter and the exact-key rule are the production ones.
 *   A2/A5  exact key only; a wrong class, a wildcard class, an exchange-specific row, a partial, a mistyped, a fractional,
 *          an inverted or an equal pair, and a cold module are all NOT GRADED — never a fallback number;
 *   A4/A6  an ungraded reconnect term is fold-neutral (it never raises the status) and HOLDS the healthy-cycle clear and
 *          the healthy transition; a baseline-only reading (the first snapshot after a start) is ungraded too;
 *   Ask A  config reasons print `Warning:`, baseline_only prints `Info:` (Langston `1585076738814247026`);
 *   Ask C  an unusable pair raises ONE crew alert per episode, `feed-health-reconnect-config-unusable`, retried on a
 *          failed write and re-armed once the pair is usable again.
 * Scope, pre-audit and rulings: `Scope Files/B_WS_RECONNECT_BACKOFF_RESET_SCOPE.md` + `_PRE_AUDIT.md`, Langston
 * `1585074823615483975` (Step 2) and `1585076738814247026` (Step 3 narrowing).
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import type { ModuleConstant } from '../../../shared/schema';

const st = vi.hoisted(() => ({ reconnectsCompleted: 0 }));
vi.mock('../../exchanges/kraken/kraken-websocket-adapter.js', () => ({
  krakenWebSocketAdapter: {
    getStatus: () => ({ isConnected: true, isConnecting: false, subscribedCount: 1, pendingCount: 0,
      reconnectAttempts: 0, reconnectsCompleted: st.reconnectsCompleted, healthy: true }),
    getI8EWsHealth: () => [{ symbol: 'BTC/USD', ageMs: 300 }],
    getHealthMetrics: () => ({ avgHeartbeatLatency: 1001 }),
  },
}));
vi.mock('../../services/passive-archive/equity-spot-archiver.js', () => ({
  getEquityTickerUpdateAges: () => [{ symbol: 'AAPL/USD', ageMs: 2_000 }],
  isEquityTickingCountWarm: () => true,
}));
const jb = vi.hoisted(() => ({
  acknowledgeFeedHealthAlerts: vi.fn(async () => [] as Array<{ id: string; mode: string }>),
  createAlert: vi.fn(async () => ({ id: 'a', inserted: true })),
  getAlertOwner: vi.fn(async () => ({ id: 'owner-1' })),
  isEngineActive: vi.fn(async () => true),
}));
vi.mock('../../services/alerts-service', () => ({
  AlertsService: { acknowledgeFeedHealthAlerts: jb.acknowledgeFeedHealthAlerts, createAlert: jb.createAlert, getAlertOwner: jb.getAlertOwner },
  formatCheckFailedMessage: (e: any) => `Feed Health Check Failed: ${e?.message ?? e}`,
}));
vi.mock('../../storage', () => ({ storage: { getAllUsers: async () => [] } }));
vi.mock('../../services/cluster-bus', () => ({ clusterBus: { on: vi.fn(), emit: vi.fn() } }));
vi.mock('../../services/trading-state-sync', () => ({ tradingStateSync: { isEngineActive: jb.isEngineActive } }));

import { _seedModuleCacheForTests, clearModuleConstantsCache, prefetchModule } from '../../services/module-constants-service';
import { db } from '../../db';
import { FeedIntegrityMonitorService, getFeedIntegrityMonitor, readReconnectPair } from '../../services/feed-integrity-monitor';
import { runFeedIntegrityCheck, _setFeedHealthSystemAlertDepsForTests, RECONNECT_CONFIG_ALERT_KEY } from '../../jobs/feed-integrity-auto-check';
import { RECONNECT_BASELINE_ONLY_ISSUE } from '../../services/feed-integrity-monitor';

function row(constantName: string, value: unknown, over: Partial<ModuleConstant> = {}): ModuleConstant {
  return { id: 0, moduleName: 'feed_health', exchange: '*', assetClass: 'crypto_spot', strategy: '*', regime: '*',
    constantName, value, updatedAt: new Date(), updatedBy: 'test', ...over } as unknown as ModuleConstant;
}
/** The liveness knobs every cycle reads, so a reconnect case never trips on an unrelated missing row. */
const LIVENESS = [
  row('warning_age_ms', 5_000), row('critical_age_ms', 10_000),
  row('warning_age_ms', 60_000, { assetClass: 'xstock_spot' }), row('critical_age_ms', 120_000, { assetClass: 'xstock_spot' }),
  row('warmup_grace_ms', 0, { assetClass: 'xstock_spot' }),
];
function seed(reconnectRows: ModuleConstant[]) { _seedModuleCacheForTests('feed_health', [...LIVENESS, ...reconnectRows]); }
const PAIR = (w: unknown, c: unknown) => [row('warning_reconnects', w), row('critical_reconnects', c)];

const WED_OPEN = new Date('2026-10-14T15:00:00Z');
const FIVE_MIN = 5 * 60_000;
let mon: FeedIntegrityMonitorService;
function cycle(n = 0) {
  st.reconnectsCompleted += n;
  vi.setSystemTime(new Date(Date.now() + FIVE_MIN));
  mon.recordSnapshot();
}
beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(WED_OPEN);
  st.reconnectsCompleted = 0;
  clearModuleConstantsCache();
  seed(PAIR(3, 5));
  mon = new FeedIntegrityMonitorService();
});
afterEach(() => { vi.useRealTimers(); clearModuleConstantsCache(); });

describe('A2/A5: the pair is read from its exact key, or not at all', () => {
  it('the seeded rows read as 3 / 5', () => {
    expect(readReconnectPair()).toEqual({ ok: true, warning: 3, critical: 5 });
  });
  const cases: Array<[string, ModuleConstant[], 'config_missing' | 'config_invalid']> = [
    ['wrong class (xstock_spot rows only)', PAIR(3, 5).map((r) => ({ ...r, assetClass: 'xstock_spot' })), 'config_missing'],
    ['wildcard class only', PAIR(3, 5).map((r) => ({ ...r, assetClass: '*' })), 'config_missing'],
    ['exchange-specific only (kraken)', PAIR(3, 5).map((r) => ({ ...r, exchange: 'kraken' })), 'config_missing'],
    ['strategy-specific only', PAIR(3, 5).map((r) => ({ ...r, strategy: 'strong_bull_trend' })), 'config_missing'],
    ['partial (warning only)', [row('warning_reconnects', 3)], 'config_missing'],
    ['none at all', [], 'config_missing'],
    ['mistyped (a string "3")', PAIR('3', 5), 'config_invalid'],
    ['fractional (3.5)', PAIR(3.5, 5), 'config_invalid'],
    ['inverted (5 / 3)', PAIR(5, 3), 'config_invalid'],
    ['equal (3 / 3)', PAIR(3, 3), 'config_invalid'],
    ['zero warning (0 / 5)', PAIR(0, 5), 'config_invalid'],
    ['unsafe integer critical', PAIR(3, 2 ** 53), 'config_invalid'],
  ];
  for (const [name, rows, reason] of cases) {
    it(`${name} ⇒ ${reason}, never a number`, () => {
      seed(rows);
      const r = readReconnectPair();
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.reason).toBe(reason);
    });
  }
  it('an exchange-specific row does not shadow or replace the exact wildcard row', () => {
    seed([...PAIR(3, 5), ...PAIR(9, 11).map((r) => ({ ...r, exchange: 'kraken' }))]);
    expect(readReconnectPair()).toEqual({ ok: true, warning: 3, critical: 5 });
  });
  it('RETAINED CACHE: a failed refresh keeps serving the last good exact pair (swap-on-success, Coltrane Step-2 ruling)', async () => {
    const sel = vi.spyOn(db, 'select').mockImplementation(() => { throw new Error('database unreachable'); });
    try {
      await expect(prefetchModule('feed_health')).rejects.toThrow('database unreachable');
      expect(sel).toHaveBeenCalled(); // the refresh really ran and really failed
      expect(readReconnectPair()).toEqual({ ok: true, warning: 3, critical: 5 });
    } finally {
      sel.mockRestore();
    }
  });
  it('...and a SUCCESSFUL refresh that finds the pair gone replaces it: the pair is then missing, not the old 3 / 5', async () => {
    const sel = vi.spyOn(db, 'select').mockImplementation(() => ({ from: () => ({ where: async () => [...LIVENESS] }) }) as any);
    try {
      await prefetchModule('feed_health');
      const r = readReconnectPair();
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.reason).toBe('config_missing');
    } finally {
      sel.mockRestore();
    }
  });
  it('a cold module ⇒ config_cold (the reader throws; the monitor catches it)', () => {
    clearModuleConstantsCache();
    const r = readReconnectPair();
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.reason).toBe('config_cold');
  });
});

describe('the governed pair decides the grade — the defaults and an override, both bases', () => {
  it('interval basis, 3 / 5: 2 healthy, 3 warning, 5 critical', () => {
    mon.recordSnapshot(); // baseline
    cycle(2); expect(mon.generateReport().metrics.status).toBe('healthy');
    cycle(3); expect(mon.generateReport().metrics.status).toBe('warning');
    cycle(5); expect(mon.generateReport().metrics.status).toBe('critical');
  });
  it('interval basis, 4 / 7: 3 healthy, 4 warning, 7 critical', () => {
    seed(PAIR(4, 7));
    mon.recordSnapshot();
    cycle(3); expect(mon.generateReport().metrics.status).toBe('healthy');
    cycle(4); expect(mon.generateReport().metrics.status).toBe('warning');
    cycle(7); expect(mon.generateReport().metrics.status).toBe('critical');
  });
  it('ring basis, 3 / 5 and then 4 / 7 on the SAME window (the rows are read every cycle, never cached at boot)', () => {
    mon.recordSnapshot();
    for (let i = 0; i < 10; i++) cycle(0);
    cycle(3); // 12 samples, 3 in the window
    let m = mon.generateReport().metrics;
    expect(m.reconnectBasis).toBe('ring');
    expect(m.status).toBe('warning');
    seed(PAIR(4, 7));
    m = mon.generateReport().metrics;
    expect(m.status).toBe('healthy');
    expect(m.reconnect).toMatchObject({ graded: true, warningReconnects: 4, criticalReconnects: 7 });
    cycle(4); // 7 in the window
    expect(mon.generateReport().metrics.status).toBe('critical');
  });
});

describe('A4/A6: an ungraded term is fold-neutral and says so', () => {
  it('BASELINE-ONLY: the first snapshot after a start is not graded and prints Info:', () => {
    st.reconnectsCompleted = 9;
    mon.recordSnapshot();
    const r = mon.generateReport();
    expect(r.metrics.reconnect).toMatchObject({ graded: false, notGradedReason: 'baseline_only', warningReconnects: 3, criticalReconnects: 5 });
    expect(r.metrics.status).toBe('healthy');
    expect(r.issues.some((l) => l.startsWith('Info: reconnects NOT GRADED (baseline_only'))).toBe(true);
    expect(mon.getHealthHistory()[0]).toMatchObject({ measured: false, reconnectGraded: false });
    cycle(0);
    const h = mon.getHealthHistory();
    expect(h[h.length - 1]).toMatchObject({ measured: true, reconnectGraded: true });
    expect(mon.generateReport().metrics.reconnect.graded).toBe(true);
  });
  it('after reset() the counter baseline survives, so the next snapshot is MEASURED (reset is not a restart)', () => {
    mon.recordSnapshot();
    cycle(0);
    mon.reset();
    cycle(1);
    expect(mon.getHealthHistory()[0]).toMatchObject({ measured: true, reconnectsSinceLastCheck: 1 });
    expect(mon.generateReport().metrics.reconnect.graded).toBe(true);
  });
  it('an unusable pair with a MEASURED burst of 9 is NOT GRADED: status healthy (sentinel), Warning: line, held clear wording', () => {
    seed([row('warning_reconnects', 3)]);
    mon.recordSnapshot();
    cycle(9);
    const r = mon.generateReport();
    expect(r.metrics.reconnect).toMatchObject({ graded: false, notGradedReason: 'config_missing', warningReconnects: null, criticalReconnects: null });
    expect(r.metrics.status).toBe('healthy');
    const line = r.issues.find((l) => l.includes('NOT GRADED'));
    expect(line).toMatch(/^Warning: reconnects NOT GRADED \(config_missing: no crypto_spot row for critical_reconnects/);
    expect(line).toContain('held, not cleared');
    expect(r.summary.some((l) => l.includes('NOT GRADED (config_missing)'))).toBe(true);
    const h = mon.getHealthHistory();
    expect(h[h.length - 1]).toMatchObject({ measured: true, reconnectGraded: false });
  });
});

describe('the job: an ungraded term HOLDS the clear; an unusable pair pages the crew once per episode (Ask C)', () => {
  const addAlert = vi.fn(async (_o: any) => ({ id: 'sys-1' }));
  let job: FeedIntegrityMonitorService;
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    addAlert.mockClear().mockImplementation(async () => ({ id: 'sys-1' }));
    jb.acknowledgeFeedHealthAlerts.mockClear().mockImplementation(async () => [{ id: 'r1', mode: 'paper' }]);
    jb.createAlert.mockClear();
    jb.isEngineActive.mockClear().mockImplementation(async () => true);
    _setFeedHealthSystemAlertDepsForTests(async () => ({ addAlert }));
    job = getFeedIntegrityMonitor();
    job.reset();
    (job as any).lastReconnectsCompleted = 0; // a running process: the next snapshot is measured
    st.reconnectsCompleted = 0;
    job.updateAlertState('warning', 'D'); // an open episode on record
    vi.spyOn(job, 'saveReport').mockImplementation(() => {});
  });
  afterEach(() => _setFeedHealthSystemAlertDepsForTests(null));

  it('RESTORE WHILE WARMING: baseline-only cycle holds; the first measured healthy cycle clears exactly once; then idempotent', async () => {
    // the singleton keeps its counter baseline across reset(); start it fresh as a restart would
    (job as any).lastReconnectsCompleted = null;
    await runFeedIntegrityCheck('auto');
    expect(jb.acknowledgeFeedHealthAlerts).not.toHaveBeenCalled();
    expect(job.getLastStatus()).toBe('warning');
    expect(addAlert).not.toHaveBeenCalled(); // baseline_only is not a settings problem: no page
    vi.setSystemTime(new Date(Date.now() + FIVE_MIN));
    await runFeedIntegrityCheck('auto');
    expect(jb.acknowledgeFeedHealthAlerts).toHaveBeenCalledTimes(1);
    expect(job.getLastStatus()).toBe('healthy');
    jb.acknowledgeFeedHealthAlerts.mockImplementation(async () => []);
    vi.setSystemTime(new Date(Date.now() + FIVE_MIN));
    await runFeedIntegrityCheck('auto');
    expect(jb.acknowledgeFeedHealthAlerts).toHaveBeenCalledTimes(2); // every healthy cycle asks; a drained table returns []
  });

  it('CONFIG MISSING: the clear and the healthy transition are held, one crew alert is raised, and it is not raised again', async () => {
    seed([]);
    vi.setSystemTime(new Date(Date.now() + FIVE_MIN));
    await runFeedIntegrityCheck('auto');
    vi.setSystemTime(new Date(Date.now() + FIVE_MIN));
    await runFeedIntegrityCheck('auto');
    expect(jb.acknowledgeFeedHealthAlerts).not.toHaveBeenCalled();
    expect(job.getLastStatus()).toBe('warning');
    expect(addAlert).toHaveBeenCalledTimes(1);
    const a = addAlert.mock.calls[0][0];
    expect(a).toMatchObject({ category: 'breakage', severity: 'warning', dedupe_key: RECONNECT_CONFIG_ALERT_KEY, metadata: { reason: 'config_missing' } });
    expect(a.body).toContain('RESOLVE THIS ROW by hand');
    expect(jb.createAlert).not.toHaveBeenCalled(); // no app alert for a healthy-but-ungraded cycle
  });

  it('a failed crew-alert write is retried on the next cycle, never lost', async () => {
    seed(PAIR(5, 3));
    addAlert.mockImplementationOnce(async () => { throw new Error('queue unwritable'); });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    await runFeedIntegrityCheck('auto');
    await runFeedIntegrityCheck('auto');
    expect(addAlert).toHaveBeenCalledTimes(2);
    expect(addAlert.mock.calls[1][0].metadata.reason).toBe('config_invalid');
  });

  it('the latch re-arms once the pair is usable: fixed ⇒ the clear runs; broken again ⇒ a second page', async () => {
    seed([]);
    await runFeedIntegrityCheck('auto');
    expect(addAlert).toHaveBeenCalledTimes(1);
    seed(PAIR(3, 5));
    vi.setSystemTime(new Date(Date.now() + FIVE_MIN));
    await runFeedIntegrityCheck('auto');
    expect(jb.acknowledgeFeedHealthAlerts).toHaveBeenCalledTimes(1);
    clearModuleConstantsCache(); // cold this time
    seed([]);
    clearModuleConstantsCache();
    await runFeedIntegrityCheck('auto');
    expect(addAlert).toHaveBeenCalledTimes(2);
    expect(addAlert.mock.calls[1][0].metadata.reason).toBe('config_cold');
  });

  it('a liveness WARNING while reconnects are ungraded still mints the app alert (the hold never suppresses a real problem)', async () => {
    seed([]);
    vi.spyOn(job, 'generateReport').mockImplementation(function (this: FeedIntegrityMonitorService) {
      const r = FeedIntegrityMonitorService.prototype.generateReport.call(this);
      return { ...r, overallGrade: 'C', metrics: { ...r.metrics, livenessGrade: 'warning', status: 'warning' } };
    });
    job.updateAlertState('healthy', 'A'); // no open episode, so the equal-status cooldown cannot be what lets it through
    await runFeedIntegrityCheck('auto');
    expect(jb.createAlert).toHaveBeenCalled();
    expect(jb.acknowledgeFeedHealthAlerts).not.toHaveBeenCalled();
  });

  it('control: the same liveness warning with the episode ALREADY recorded at warning is held by the cooldown, not by #1209', async () => {
    seed([]);
    vi.spyOn(job, 'generateReport').mockImplementation(function (this: FeedIntegrityMonitorService) {
      const r = FeedIntegrityMonitorService.prototype.generateReport.call(this);
      return { ...r, overallGrade: 'C', metrics: { ...r.metrics, livenessGrade: 'warning', status: 'warning' } };
    });
    job.updateAlertState('warning', 'C');
    await runFeedIntegrityCheck('auto');
    expect(jb.createAlert).not.toHaveBeenCalled();
  });

  it('6(b): a BASELINE-ONLY start leaves its transient Info line OUT of the app alert message, and keeps it in the report', async () => {
    (job as any).lastReconnectsCompleted = null; // a restart: the first snapshot only sets the baseline
    vi.spyOn(job, 'generateReport').mockImplementation(function (this: FeedIntegrityMonitorService) {
      const r = FeedIntegrityMonitorService.prototype.generateReport.call(this);
      return { ...r, overallGrade: 'C', metrics: { ...r.metrics, livenessGrade: 'warning', status: 'warning' } };
    });
    job.updateAlertState('healthy', 'A');
    await runFeedIntegrityCheck('auto');
    expect(jb.createAlert).toHaveBeenCalled();
    const report = (job.generateReport as any).mock.results[0].value;
    expect(report.issues).toContain(RECONNECT_BASELINE_ONLY_ISSUE);
    for (const [arg] of jb.createAlert.mock.calls as any[]) expect(arg.message).not.toContain('baseline_only');
  });

  it('6(b) control: a CONFIG reason keeps its Warning NOT GRADED line IN the message (it is constant while the problem lasts)', async () => {
    seed([]);
    vi.spyOn(job, 'generateReport').mockImplementation(function (this: FeedIntegrityMonitorService) {
      const r = FeedIntegrityMonitorService.prototype.generateReport.call(this);
      return { ...r, overallGrade: 'C', metrics: { ...r.metrics, livenessGrade: 'warning', status: 'warning' } };
    });
    job.updateAlertState('healthy', 'A');
    await runFeedIntegrityCheck('auto');
    expect(jb.createAlert).toHaveBeenCalled();
    for (const [arg] of jb.createAlert.mock.calls as any[]) expect(arg.message).toContain('Warning: reconnects NOT GRADED (config_missing');
  });

  it('E2: the system-alert seam is test-only — outside vitest it throws', () => {
    const env = { NODE_ENV: process.env.NODE_ENV, VITEST: process.env.VITEST };
    try {
      process.env.NODE_ENV = 'production'; delete process.env.VITEST;
      expect(() => _setFeedHealthSystemAlertDepsForTests(null)).toThrow('test-only');
    } finally {
      process.env.NODE_ENV = env.NODE_ENV; if (env.VITEST !== undefined) process.env.VITEST = env.VITEST;
    }
  });

  it('DORMANT: trading inactive returns the dormant report — reconnect dormant, no clear, no page', async () => {
    jb.isEngineActive.mockImplementation(async () => false);
    seed([]);
    const r = await runFeedIntegrityCheck('auto');
    expect(r.metrics.reconnect).toMatchObject({ graded: false, notGradedReason: 'dormant' });
    expect(jb.acknowledgeFeedHealthAlerts).not.toHaveBeenCalled();
    expect(addAlert).not.toHaveBeenCalled();
  });
});

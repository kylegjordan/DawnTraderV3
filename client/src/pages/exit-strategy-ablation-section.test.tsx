// @vitest-environment jsdom
/**
 * B-VPNL-WRITER-BOUND (row 115) P6 — ExitStrategyAblationSection renders the robust figures and
 * N/A (never 0) for a missing one, under BOTH mounts: no endpointBase (Analytics) and the
 * xStocks tab's `/api/xstocks/exit-strategy-ablation`.
 */
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ apiFetch: vi.fn() }));
vi.mock('@/lib/api', () => ({ apiFetch: mocks.apiFetch }));

import { ExitStrategyAblationSection } from './analytics';

const variant = (id: string, over: Record<string, unknown> = {}) => ({
  variantId: id, variantName: `v_${id}`, n: 10, meanPnlPct: 0.4, stdPnlPct: 1, meanDiffVsBaseline: 0.2,
  stdDiffVsBaseline: 0.5, sharpeScore: 1.26, winRatePct: 60, exitReasonBreakdown: { BE_stop: 10 },
  meanDurationMin: 42, medianPnlPct: 0.1, beatVsBaseline: 4, tieVsBaseline: 5, loseVsBaseline: 1,
  medianNonTiedDiff: 0.15, excludedNullPnl: 2, validityCounts: { ok: 10, config_unreadable: 2 },
  windowGap: { p50S: 44, p90S: 300, p99S: 900, gapKnown: 7, gapUnknown: 3, coverageBelowOneShare: 0.2 },
  ...over,
});

const data = (over: Record<string, unknown> = {}) => ({
  ok: true,
  data: {
    window: 'rolling_7d', windowStart: '', windowEnd: '', regimeFilter: null, totalTrades: 10, totalRows: 20,
    variants: [variant('A'), variant('B'), variant('C', { medianPnlPct: null, beatVsBaseline: undefined })],
    minNTotal: 200, minNPerRegime: 50, ready: false, readinessUnknownReason: null,
    excludedRows: { total: 2, byValidity: { config_unreadable: 2 }, byExitReason: { INSUFFICIENT_DATA: 2 } },
    ...over,
  },
});

async function waitFor(el: Element, pred: () => boolean) {
  const deadline = Date.now() + 2_000;
  while (Date.now() < deadline) {
    if (pred()) return;
    await act(async () => { await new Promise(r => setTimeout(r, 10)); });
  }
  throw new Error(`timed out; text: ${el.textContent}`);
}

describe('ExitStrategyAblationSection (P6)', () => {
  let container: HTMLDivElement;
  let root: Root;
  beforeEach(() => {
    (globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });
  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
    vi.clearAllMocks();
  });

  const mount = async (props: Record<string, unknown>) => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    await act(async () => {
      root.render(
        <QueryClientProvider client={qc}>
          <ExitStrategyAblationSection {...(props as any)} />
        </QueryClientProvider>,
      );
    });
    await waitFor(container, () => !!container.querySelector('[data-testid="exit-ablation-btl-B"]'));
  };
  const cell = (id: string) => container.querySelector(`[data-testid="${id}"]`)?.textContent;

  for (const [label, props, url] of [
    ['Analytics mount (no endpointBase)', { assetClass: 'crypto_spot' }, '/api/analytics/exit-strategy-ablation?window=rolling_7d'],
    ['xStocks tab mount', { assetClass: 'xstock_spot', endpointBase: '/api/xstocks/exit-strategy-ablation' }, '/api/xstocks/exit-strategy-ablation?window=rolling_7d'],
  ] as const) {
    it(`${label}: median, beat/tie/lose, excluded count, mean-based label, N/A for missing`, async () => {
      mocks.apiFetch.mockResolvedValue(data());
      await mount(props);
      expect(mocks.apiFetch).toHaveBeenCalledWith(url);
      expect(cell('exit-ablation-median-B')).toBe('+0.100');
      expect(cell('exit-ablation-btl-B')).toBe('4 / 5 / 1');
      expect(cell('exit-ablation-median-C')).toBe('N/A');
      expect(cell('exit-ablation-btl-C')).toBe('N/A');
      expect(cell('exit-ablation-excluded')).toContain('2');
      expect(container.textContent).toContain('Score (mean-based)');
      expect(cell('exit-ablation-readiness')).toBe('ACCUMULATING');
    });
  }

  it('readiness UNKNOWN is shown with its reason, and min n renders N/A', async () => {
    mocks.apiFetch.mockResolvedValue(data({ ready: null, minNTotal: null, minNPerRegime: null, readinessUnknownReason: 'b73_min_n_total missing' }));
    await mount({ assetClass: 'crypto_spot' });
    expect(cell('exit-ablation-readiness')).toContain('READINESS UNKNOWN');
    expect(cell('exit-ablation-readiness')).toContain('b73_min_n_total missing');
    expect(container.textContent).toContain('min n: N/A');
  });
});

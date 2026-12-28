// @vitest-environment jsdom
/**
 * B-VTS-BOOKING-REFUSAL-VISIBILITY (#1130) P6 — the Booking refusals and Twin outcomes sections render the VTS numbers
 * on the VTS tab and the explicit not-instrumented / not-applicable states on paper and live (never a 0 or a "--"
 * there, even though the payload carries the VTS counts); and the rolling table's relabelled rows name the lane's
 * real window and no longer name the EV floor.
 */
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/api', () => ({ apiFetch: vi.fn(async () => ({ ok: true, json: async () => ({}) })) }));

import {
  BookingRefusalAndTwinSections,
  BOOKING_REFUSALS_NOT_INSTRUMENTED,
  TWIN_OUTCOMES_NOT_APPLICABLE,
} from './vts-booking-refusal-sections';
import { FilterDiagnosticsPanel } from './vts-filter-diagnostics-panel';

const payload = (window: 'rolling_24h' | 'since_process_start' = 'rolling_24h'): any => ({
  ok: true,
  lastScan: null,
  rolling24h: { totalScans: 0, totalPairsScanned: 0, uniquePairsScanned: 0, aggregated: { quant: { global: {} }, pattern: { global: {} } } },
  bookingRefusals: {
    window,
    labels: { taker_no_entry_ask: 'Taker entry with no usable ask', entry_window: 'Outside the entry window (worse side)' },
    windowed: { byReason: { taker_no_entry_ask: 9, entry_window: 4 }, total: 13, denominator: 52 },
    lastCycle: { byReason: { taker_no_entry_ask: 1 }, total: 1, denominator: 3 },
  },
  twinOutcomes: {
    window,
    labels: { attempted: 'Twin attempts', opened: 'Twin opened', 'skip:no_entry_ask': 'Skipped: no usable ask for the taker twin' },
    windowed: { attempted: 7, opened: 5, 'skip:no_entry_ask': 2 },
    lastCycle: { attempted: 1, opened: 1 },
  },
});

let host: HTMLDivElement;
let root: Root;
beforeEach(() => { host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host); });
afterEach(() => { act(() => root.unmount()); host.remove(); });

const render = (el: React.ReactElement) => act(() => {
  root.render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{el}</QueryClientProvider>);
});
const byTestId = (id: string) => host.querySelector(`[data-testid="${id}"]`);

describe('BookingRefusalAndTwinSections', () => {
  it('VTS tab: shows the counts, the denominator and the share', () => {
    render(<BookingRefusalAndTwinSections data={payload()} modeTail={null} />);
    expect(byTestId('fd-booking-refusals-total')?.textContent).toBe('13');
    expect(byTestId('fd-booking-refusals-total-last')?.textContent).toBe('1');
    expect(byTestId('fd-booking-refusal-taker_no_entry_ask')?.textContent).toContain('Taker entry with no usable ask');
    expect(host.textContent).toContain('25.0%'); // 13 of 52
    expect(byTestId('fd-twin-outcome-opened')?.textContent).toContain('5');
    expect(byTestId('fd-twin-outcomes-mismatch')).toBeNull(); // 5 + 2 = 7 attempts
    expect(host.textContent).toContain('rolling 24 h');
  });

  for (const mode of ['paper', 'live'] as const) {
    it(`${mode} tab: the explicit states, and none of the VTS numbers, though the payload carries them`, () => {
      render(<BookingRefusalAndTwinSections data={payload()} modeTail={mode} />);
      expect(byTestId('fd-booking-refusals-state')?.textContent).toBe(BOOKING_REFUSALS_NOT_INSTRUMENTED);
      expect(byTestId('fd-twin-outcomes-state')?.textContent).toBe(TWIN_OUTCOMES_NOT_APPLICABLE);
      expect(byTestId('fd-booking-refusals-total')).toBeNull();
      const cardText = (byTestId('fd-booking-refusals')?.textContent ?? '') + (byTestId('fd-twin-outcomes')?.textContent ?? '');
      expect(cardText).not.toMatch(/\b13\b|\b7\b|--/);
      expect(cardText).not.toMatch(/(^|\s)0(\s|$)/);
    });
  }

  it('xStock window is named as since process start', () => {
    render(<BookingRefusalAndTwinSections data={payload('since_process_start')} modeTail={null} assetClass="xstock_spot" />);
    expect(host.textContent).toContain('since process start');
  });

  it('an older server build (no fields) says no cycle yet, not zeros', () => {
    render(<BookingRefusalAndTwinSections data={{ ok: true } as any} modeTail={null} />);
    expect(byTestId('fd-booking-refusals-state')?.textContent).toContain('No VTS cycle recorded yet');
    expect(byTestId('fd-twin-outcomes-state')?.textContent).toContain('No VTS cycle recorded yet');
  });

  it('outcomes that do not add up to the attempts are flagged', () => {
    const p = payload();
    p.twinOutcomes.windowed = { attempted: 9, opened: 5 };
    render(<BookingRefusalAndTwinSections data={p} modeTail={null} />);
    expect(byTestId('fd-twin-outcomes-mismatch')).not.toBeNull();
  });
});

describe('FilterDiagnosticsPanel — the relabelled rolling rows (FOLD-1, FOLD-3)', () => {
  const ve = {
    quantPatternDetected: 0, quantPatternNoDetection: 0, patternDetected: 0, patternNoDetection: 0, patternPairsEvaluated: 0,
    quantStrategyEvaluations: 100, patternStrategyEvaluations: 20, totalStrategyEvaluations: 120,
    quantStrategyNulls: 60, patternStrategyNulls: 10, quantSignalsRejected: 30, patternSignalsRejected: 7, signalsRejected: 37,
    quantPairsEvaluated: 0, signalsGenerated: 0, pairsSkippedNoPrice: 0, pairsSkippedInsufficientOHLC: 0,
    nullReasons: { conditionsNotMet: 60, adxGuard: 0, duplicatePosition: 0, uniqueDuplicateCombos: 0, maxOpenTrades: 0, regimeNoStrategies: 0, familyFilterMismatch: 0 },
    rejectedReasons: { netEvBelowFloor: 20 },
    byStrategy: {}, nullReasonDetail: { conditions_not_met: 70, net_ev_rejected: 20, taker_no_entry_ask: 9, entry_window: 4, max_open_trades: 4 },
    quantNullReasonDetail: {}, patternNullReasonDetail: {},
  };
  const rowText = (label: string) =>
    Array.from(host.querySelectorAll('tr')).find((tr) => tr.querySelector('td')?.textContent?.startsWith(label))?.textContent ?? '';

  it('crypto VTS: the three rows name the rolling 24 h window; the rejected row no longer names the EV floor', () => {
    render(<FilterDiagnosticsPanel data={{ ...payload(), vtsEvaluation: ve } as any} isLoading={false} />);
    expect(rowText('Total Strategy Evaluations')).toContain('rolling 24 h');
    expect(rowText('True Strategy Nulls')).toContain('rolling 24 h');
    const rej = rowText('Post-Signal Rejections');
    expect(rej).toContain('rolling 24 h');
    expect(rej).toContain('37');
    expect(rej).not.toContain('Net EV');
    expect(host.textContent).not.toContain('since process start — in-memory');
    expect(host.textContent).toContain('rolling 24 h — Strategy & Null Reason Breakdown'); // finding 1: header = rows
  });

  it('xStock VTS: the same rows name the in-process lifetime, which is what that lane\u2019s counts are', () => {
    render(<FilterDiagnosticsPanel data={{ ...payload('since_process_start'), vtsEvaluation: ve } as any} isLoading={false} assetClass="xstock_spot" />);
    expect(rowText('Total Strategy Evaluations')).toContain('since process start');
    expect(rowText('Post-Signal Rejections')).toContain('since process start');
    expect(host.textContent).toContain('since process start (resets on restart) — Strategy & Null Reason Breakdown');
    expect(host.textContent).not.toContain('24-Hour Rolling — Strategy'); // the header no longer contradicts the rows
  });
});
